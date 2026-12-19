/** Diagnostik + perbaikan GRANT untuk role Supabase (anon/authenticated/service_role). */
import pg from "pg";

const password = process.env.DB_PASSWORD;
const host = process.env.DB_HOST;
const user = process.env.DB_USER;
if (!password || !host || !user) { console.error("Env DB_PASSWORD/DB_HOST/DB_USER belum lengkap."); process.exit(1); }

const client = new pg.Client({
  host, port: 5432, user, password, database: "postgres",
  ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 15000,
});

try {
  await client.connect();

  // --- Diagnostik awal ---
  const diag = await client.query(`
    select c.relname, c.relrowsecurity as rls,
      (select count(*) from pg_policies p where p.tablename = c.relname) as policies
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r'
    order by c.relname
  `);
  console.log("Tabel & RLS:");
  for (const r of diag.rows) console.log(`  ${r.relname}: rls=${r.rls} policies=${r.policies}`);

  const grants = await client.query(`
    select grantee, table_name, string_agg(privilege_type, ',') perms
    from information_schema.role_table_grants
    where table_schema='public' and grantee in ('anon','authenticated','service_role')
    group by grantee, table_name order by table_name, grantee
  `);
  console.log("\nGRANT yang ada:", grants.rows.length ? "" : "(kosong)");
  for (const r of grants.rows) console.log(`  ${r.grantee} on ${r.table_name}: ${r.perms}`);

  // --- Perbaikan: GRANT standar Supabase ---
  await client.query(`
    grant usage on schema public to anon, authenticated, service_role;
    grant select, insert, update, delete on all tables in schema public to anon, authenticated, service_role;
    grant usage, select on all sequences in schema public to anon, authenticated, service_role;
    grant execute on all functions in schema public to anon, authenticated, service_role;
    alter default privileges in schema public
      grant select, insert, update, delete on tables to anon, authenticated, service_role;
    alter default privileges in schema public
      grant usage, select on sequences to anon, authenticated, service_role;
    alter default privileges in schema public
      grant execute on functions to anon, authenticated, service_role;
  `);
  console.log("\nGRANT diperbarui ✓");

  // --- Verifikasi ulang ---
  const after = await client.query(`
    select grantee, count(*) as n_tables
    from information_schema.role_table_grants
    where table_schema='public' and grantee in ('anon','authenticated','service_role')
    group by grantee
  `);
  console.log("Setelah:", JSON.stringify(after.rows));

  // Cek fungsi RPC
  const fns = await client.query(`
    select p.proname, p.prosecdef as security_definer,
      coalesce(string_agg(distinct a.grantee, ','), '(belum ada grant)') grantees
    from pg_proc p
    left join pg_namespace n on n.oid = p.pronamespace
    left join lateral (select 'public' as grantee) a on true
    where n.nspname='public' and p.proname in ('get_financial_health','get_budget_spent')
    group by p.proname, p.prosecdef
  `);
  console.log("RPC:", JSON.stringify(fns.rows));

  console.log("\nSelesai ✓");
} catch (e) {
  console.error("GAGAL:", e.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}

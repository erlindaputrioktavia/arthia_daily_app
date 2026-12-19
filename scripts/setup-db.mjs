/**
 * Setup database KeuanganKu langsung ke Postgres Supabase.
 * Jalankan:  DB_PASSWORD=xxx node scripts/setup-db.mjs
 * Menjalankan skema (PRD §8) lalu seed data demo (PRD §9).
 */
import pg from "pg";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const password = process.env.DB_PASSWORD;
if (!password) {
  console.error("DB_PASSWORD belum diisi.");
  process.exit(1);
}

const host = process.env.DB_HOST || "db.nefibsgxrdijwsxqbfew.supabase.co";
const user = process.env.DB_USER || "postgres";
console.log(`Host: ${host}  User: ${user}`);

const client = new pg.Client({
  host,
  port: Number(process.env.DB_PORT || 5432),
  user,
  password,
  database: "postgres",
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 15000,
});

const files = ["supabase/migrations/0001_init.sql", "supabase/seed.sql"];

try {
  await client.connect();
  console.log("Terhubung ke Postgres Supabase ✓");

  for (const f of files) {
    const sql = readFileSync(resolve(root, f), "utf8");
    console.log(`Menjalankan ${f} ...`);
    await client.query(sql);
    console.log(`  ✓ ${f} selesai`);
  }

  // Verifikasi tabel
  const { rows } = await client.query(`
    select table_name from information_schema.tables
    where table_schema = 'public' and table_type = 'BASE TABLE'
    order by table_name
  `);
  console.log("\nTabel public:", rows.map((r) => r.table_name).join(", "));

  const counts = await client.query(`
    select
      (select count(*) from public.categories) as categories,
      (select count(*) from auth.users) as auth_users,
      (select count(*) from public.transactions) as transactions,
      (select count(*) from public.budgets) as budgets
  `);
  console.log("Seed:", JSON.stringify(counts.rows[0]));
  console.log("\nSetup database selesai ✓");
} catch (e) {
  console.error("GAGAL:", e.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}

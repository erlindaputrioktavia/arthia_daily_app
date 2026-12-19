/** Buat user uji registrasi (dev). Meniru signup yang sudah dikonfirmasi email. */
import pg from "pg";

const password = process.env.DB_PASSWORD;
const host = process.env.DB_HOST;
const user = process.env.DB_USER;
const email = process.env.TEST_EMAIL || "uji.e2e@keuanganku.id";
const pass = process.env.TEST_PASS || "Testing12345!";
if (!password || !host || !user) { console.error("Env DB belum lengkap."); process.exit(1); }

const client = new pg.Client({
  host, port: 5432, user, password, database: "postgres",
  ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 15000,
});

try {
  await client.connect();

  // hapus bila sudah ada (idempoten)
  await client.query(`delete from auth.users where email = $1`, [email]);

  const { rows } = await client.query(
    `insert into auth.users (
       instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
       raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
       confirmation_token, email_change, email_change_token_new, recovery_token
     ) values (
       '00000000-0000-0000-0000-000000000000', gen_random_uuid(),
       'authenticated', 'authenticated', $1, crypt($2, gen_salt('bf')), now(),
       '{"provider":"email","providers":["email"]}', '{"full_name":"Uji E2E"}',
       now(), now(), '', '', '', ''
     ) returning id`,
    [email, pass]
  );
  const id = rows[0].id;

  await client.query(
    `insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
     values (gen_random_uuid(), $1::uuid, $1::uuid, jsonb_build_object('sub', $1, 'email', $2::text), 'email', now(), now(), now())`,
    [id, email]
  );

  // trigger handle_new_user seharusnya sudah membuat profile/sources/goals
  const check = await client.query(
    `select
       (select count(*) from public.profiles where id = $1) as profiles,
       (select count(*) from public.sources where user_id = $1) as sources,
       (select count(*) from public.savings_goals where user_id = $1) as goals`,
    [id]
  );
  console.log("User uji:", email, "id:", id);
  console.log("Hasil trigger handle_new_user:", JSON.stringify(check.rows[0]));
} catch (e) {
  console.error("GAGAL:", e.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}

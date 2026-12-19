/** Hapus user uji registrasi (dev). */
import pg from "pg";

const client = new pg.Client({
  host: process.env.DB_HOST, port: 5432, user: process.env.DB_USER,
  password: process.env.DB_PASSWORD, database: "postgres",
  ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 15000,
});
try {
  await client.connect();
  const r = await client.query("delete from auth.users where email = $1", [
    process.env.TEST_EMAIL || "uji.e2e@keuanganku.id",
  ]);
  console.log("user terhapus:", r.rowCount);
  const k = await client.query(
    "select (select count(*) from auth.users) users, (select count(*) from public.sources) sources, (select count(*) from public.transactions) tx, (select count(*) from public.notifications) notif"
  );
  console.log("sisa data:", JSON.stringify(k.rows[0]));
} catch (e) {
  console.error("GAGAL:", e.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}

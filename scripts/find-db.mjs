/** Brute-force session pooler: semua region x index, retry bila DNS flaky. */
import pg from "pg";

const REF = "nefibsgxrdijwsxqbfew";
const password = process.env.DB_PASSWORD;
if (!password) { console.error("DB_PASSWORD kosong"); process.exit(1); }

const regions = [
  "ap-southeast-1", "ap-northeast-1", "ap-southeast-2", "ap-south-1",
  "ap-northeast-2", "us-east-1", "us-west-1", "eu-west-1", "eu-central-1",
  "eu-west-2", "eu-north-1", "ca-central-1", "sa-east-1", "us-east-2",
  "me-south-1", "af-south-1",
];
const indexes = [0, 1, 2];

async function tryConnect(host) {
  let lastErr = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    const client = new pg.Client({
      host, port: 5432, user: `postgres.${REF}`, password, database: "postgres",
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 6000,
    });
    try {
      await client.connect();
      const { rows } = await client.query("select current_database() db, current_user u, version() v");
      await client.end();
      return { ok: true, rows: rows[0] };
    } catch (e) {
      try { await client.end(); } catch {}
      lastErr = e.message;
      // retry hanya untuk error DNS/jaringan asli
      if (!/getaddrinfo|timeout expired/i.test(e.message)) break;
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  return { ok: false, error: lastErr };
}

for (const region of regions) {
  for (const idx of indexes) {
    const host = `aws-${idx}-${region}.pooler.supabase.com`;
    const res = await tryConnect(host);
    if (res.ok) {
      console.log("SUKSES:", host, JSON.stringify(res.rows));
      process.exit(0);
    }
    // tampilkan hanya error berarti (bukan DNS mentah)
    console.log(host, "x", res.error);
  }
}
console.log("Tidak ada yang cocok.");

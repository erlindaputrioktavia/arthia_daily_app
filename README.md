# KeuanganKu

Aplikasi keuangan personal — catat pemasukan & pengeluaran, kelola sumber dana, anggaran dengan Smart Spending Alert, target tabungan, dan analisis kesehatan keuangan.

**Stack:** Next.js 14 (App Router, TypeScript) · Tailwind CSS + shadcn/ui-style components · Supabase (Auth, Postgres + RLS, Realtime) · react-hook-form + zod · Recharts · date-fns

Dibangun mengikuti **PRD & Rancangan Database – Aplikasi Keuangan Personal**.

## Setup

1. **Buat project Supabase** di https://supabase.com.
2. **SQL Editor** — jalankan urutan ini:
   - `supabase/migrations/0001_init.sql` (skema, trigger, fungsi analisis, RLS, realtime)
   - `supabase/seed.sql` (opsional — data demo)
3. **Authentication → Sign In / Providers → Email**: untuk pengembangan, matikan *Confirm email* agar registrasi langsung masuk.
4. Salin `.env.local.example` menjadi `.env.local`, isi:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   (Project Settings → API)
5. `npm install` lalu `npm run dev`, buka http://localhost:3000.

> Untuk Supabase lokal: taruh file SQL di `supabase/migrations/` lalu `npx supabase db reset`.

**Akun demo** (bila seed dijalankan): `demo@keuanganku.test` / `Demo12345!`

## Struktur

```
app/
  (auth)/login, register      # autentikasi
  (app)/                      # dilindungi middleware
    page.tsx                  # Ringkasan (dashboard)
    pemasukan, pengeluaran    # daftar + filter bulan/kategori/sumber
    sumber-dana               # dompet/rekening/e-wallet
    anggaran                  # anggaran bulanan + riwayat notifikasi
    tabungan                  # target & setoran/penarikan
    analisis                  # health score, bar chart, pie chart
    profil                    # nama, pengali dana darurat, logout
components/                   # ui (gaya shadcn), forms, charts, notification-bell
lib/
  supabase/                   # client (browser), server (RSC/action), middleware
  actions/                    # server actions + validasi zod
  format.ts, time.ts          # Rp 9.000.000,- · dd/MM/yyyy HH:mm · zona Asia/Jakarta
  validators.ts, data.ts      # skema zod & query data
supabase/
  migrations/0001_init.sql    # skema + trigger + fungsi analisis + RLS (dari PRD §8)
  seed.sql                    # data demo (PRD §9)
middleware.ts                 # proteksi route (FR-1.2)
```

## Script Utilitas (koneksi langsung ke Postgres)

Bila SQL Editor tidak dipakai, skema & seed bisa dijalankan langsung ke Postgres via session pooler:

```powershell
$env:DB_PASSWORD='[password database]'
$env:DB_HOST='aws-1-[region]-[index].pooler.supabase.com'   # salin dari Dashboard → Connect → Session pooler
$env:DB_USER='postgres.[PROJECT-REF]'                       # username pooler, bukan "postgres"
node scripts/setup-db.mjs        # jalankan 0001_init.sql + seed.sql
node scripts/fix-grants.mjs      # perbaiki GRANT (lihat catatan di bawah)
```

- `scripts/create-test-user.mjs` / `scripts/cleanup-test-user.mjs` — buat/hapus user uji (dev).
- Host pooler **tidak bisa disusun dari nama region** (indeks cluster bervariasi) — salin dari Dashboard.
- Direct connection `db.[PROJECT-REF].supabase.co` pada project baru hanya tersedia via **IPv6**.
- **GRANT**: project Supabase baru hanya memberi default privilege `TRUNCATE/TRIGGER/REFERENCES` —
  REST API akan menolak dengan `permission denied for table ...` sampai
  `fix-grants.mjs` memberi `SELECT/INSERT/UPDATE/DELETE` + sequences + execute ke
  `anon`, `authenticated`, dan `service_role` (RLS tetap melindungi data).

## Catatan Penting

- **Smart Spending Alert** dibuat oleh trigger database saat pengeluaran melewati 50/80/100/>100% anggaran; notifikasi masuk **real-time** (toast + lonceng) tanpa refresh — hanya tabel `notifications` yang di-publish ke realtime.
- Setelah anggaran dibuat/diubah aplikasi memanggil `rpc('check_budget_alerts_for_budget')` (FR-6.5).
- Saldo sumber dana **dihitung dari transaksi** (view `v_source_balances`), bukan disimpan.
- Pengeluaran/setoran yang akan membuat saldo sumber dana negatif memunculkan **peringatan + konfirmasi** (FR-4.3).
- Target sistem (dana darurat 3–6× pemasukan, tabungan 24× pemasukan) disinkronkan otomatis dari `get_financial_health` setiap pemasukan/pengali berubah (FR-7.3).
- Semua zona waktu memakai **Asia/Jakarta (WIB)**; `transaction_at` = waktu kejadian, `created_at` = waktu pencatatan sistem (FR-5).
- **Quirk data seed (PRD §9):** pengeluaran Dompet pada seed berjumlah Rp 2.950.000 sementara saldo awal hanya Rp 200.000, sehingga saldo Dompet demo = **−Rp 2.750.000** (total saldo tetap Rp 13.500.000). Ini mengikuti PRD apa adanya; naikkan `initial_balance` Dompet bila ingin demo tanpa saldo negatif.

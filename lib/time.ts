/**
 * Utilitas zona waktu Asia/Jakarta (WIB, UTC+7 tanpa DST).
 * Semua perhitungan bulan anggaran/transaksi mengikuti WIB.
 */

const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;

/** Bagi tahun/bulan/tanggal sebuah Date pada sudut pandang Jakarta. */
function jakartaParts(d: Date = new Date()) {
  const j = new Date(d.getTime() + JAKARTA_OFFSET_MS);
  return {
    year: j.getUTCFullYear(),
    month: j.getUTCMonth(), // 0–11
    day: j.getUTCDate(),
  };
}

/** Awal & akhir bulan berjalan (WIB) sebagai Date UTC-instant yang tepat. */
export function jakartaMonthRange(ref: Date = new Date()): { start: Date; end: Date } {
  const { year, month } = jakartaParts(ref);
  const start = new Date(Date.UTC(year, month, 1) - JAKARTA_OFFSET_MS);
  const end = new Date(Date.UTC(year, month + 1, 1) - JAKARTA_OFFSET_MS);
  return { start, end };
}

/** Kunci bulan versi aplikasi: "YYYY-MM-01" (dipakai untuk budgets.month & input type=month). */
export function jakartaMonthKey(ref: Date = new Date()): string {
  const { year, month } = jakartaParts(ref);
  return `${year}-${String(month + 1).padStart(2, "0")}-01`;
}

/** "YYYY-MM" (nilai input type=month) → "YYYY-MM-01" */
export const monthKeyToDate = (month: string) => `${month}-01`;

/** Tahun berjalan (WIB). */
export function jakartaYear(ref: Date = new Date()): number {
  return jakartaParts(ref).year;
}

/**
 * Input datetime-local ("YYYY-MM-DDTHH:mm") dianggap waktu WIB,
 * dikonversi ke ISO dengan offset +07:00 untuk kolom timestamptz.
 * Idempoten: nilai yang sudah berisi offset/Z dikembalikan apa adanya.
 */
export function jakartaLocalToISO(local: string): string {
  const v = local.trim();
  if (!v) return new Date().toISOString();
  if (/[zZ]$/.test(v) || /[+-]\d{2}:?\d{2}$/.test(v)) return v;
  return v.length === 16 ? `${v}:00+07:00` : `${v}+07:00`;
}

/** Nilai default untuk input datetime-local: sekarang dalam WIB (menit saja). */
export function nowJakartaLocalInput(): string {
  const j = new Date(Date.now() + JAKARTA_OFFSET_MS);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${j.getUTCFullYear()}-${p(j.getUTCMonth() + 1)}-${p(j.getUTCDate())}T${p(j.getUTCHours())}:${p(j.getUTCMinutes())}`;
}

/** "2026-12-01T..." Date → nilai input type=month ("YYYY-MM") menurut WIB. */
export function toMonthInputValue(d: Date = new Date()): string {
  const { year, month } = jakartaParts(d);
  return `${year}-${String(month + 1).padStart(2, "0")}`;
}

/** "YYYY-MM" (nilai input type=month) → rentang awal–akhir bulan (WIB) */
export function monthKeyToRange(month: string): { start: Date; end: Date } {
  const [y, m] = month.split("-").map(Number);
  return {
    start: new Date(Date.UTC(y, m - 1, 1) - JAKARTA_OFFSET_MS),
    end: new Date(Date.UTC(y, m, 1) - JAKARTA_OFFSET_MS),
  };
}

/** ISO timestamptz → nilai input datetime-local menurut WIB ("YYYY-MM-DDTHH:mm") */
export function isoToJakartaLocal(iso: string): string {
  const j = new Date(new Date(iso).getTime() + JAKARTA_OFFSET_MS);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${j.getUTCFullYear()}-${p(j.getUTCMonth() + 1)}-${p(j.getUTCDate())}T${p(
    j.getUTCHours()
  )}:${p(j.getUTCMinutes())}`;
}

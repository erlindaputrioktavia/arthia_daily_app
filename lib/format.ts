import { format } from "date-fns";

/** Rp 9.000.000,- — titik pemisah ribuan, akhiran ,- */
export const formatRupiah = (n: number) =>
  `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(n)},-`;

/** Ringkas untuk kartu kecil: Rp 9 jt / Rp 9,5 rb */
export const formatRupiahCompact = (n: number) => {
  const abs = Math.abs(n);
  if (abs >= 1_000_000_000)
    return `Rp ${(n / 1_000_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} M`;
  if (abs >= 1_000_000)
    return `Rp ${(n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt`;
  if (abs >= 1_000)
    return `Rp ${(n / 1_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} rb`;
  return formatRupiah(n);
};

/** dd/mm/yyyy HH:mm (24 jam, WIB) */
export const formatDateTime = (d: Date | string) =>
  format(new Date(d), "dd/MM/yyyy HH:mm");

/** dd/mm/yyyy */
export const formatDate = (d: Date | string) => format(new Date(d), "dd/MM/yyyy");

/** "2026-12" → "Desember 2026" (bulan mengikuti penggunaan aplikasi, bukan Date lokal) */
const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export const formatMonthLabel = (monthKey: string) => {
  const [y, m] = monthKey.split("-");
  const idx = Number(m) - 1;
  return `${MONTH_NAMES[idx] ?? m} ${y}`;
};

/** "1000000" atau "Rp 1.000.000" atau "1.000.000" → 1000000 */
export const parseRupiah = (s: string) => Number(String(s).replace(/\D/g, "")) || 0;

/** Ubah string berformat saat mengetik menjadi string digit terformat ("1.000.000") */
export const formatDigits = (s: string) => {
  const digits = s.replace(/\D/g, "");
  if (!digits) return "";
  return Number(digits).toLocaleString("id-ID");
};

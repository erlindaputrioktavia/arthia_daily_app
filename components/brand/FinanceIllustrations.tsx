import { useId } from "react";
import { cn } from "@/lib/utils";

interface IllustrationProps {
  className?: string;
}

/**
 * Koleksi ilustrasi soft-shaded lineless pastel Arthia Daily.
 * Mengikuti gaya visual referensi: gradasi lembut, tanpa garis luar tebal,
 * ramah dan minimalis.
 */

/** Dompet pastel dengan kartu & tumpukan koin (Auth, Ringkasan, Sumber Dana). */
export function WalletIllustration({ className }: IllustrationProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 220 156"
      fill="none"
      className={cn("h-auto w-full select-none", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id={`wi-body-${uid}`} x1="48" y1="62" x2="150" y2="132" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D7C7FF" />
          <stop offset="55%" stopColor="#C1ADF5" />
          <stop offset="100%" stopColor="#A992E8" />
        </linearGradient>
        <linearGradient id={`wi-card-${uid}`} x1="60" y1="24" x2="130" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B8C9FF" />
          <stop offset="100%" stopColor="#8CA7FF" />
        </linearGradient>
        <linearGradient id={`wi-coin-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF0C9" />
          <stop offset="100%" stopColor="#F5C97B" />
        </linearGradient>
      </defs>

      {/* Bayangan lembut bawah */}
      <ellipse cx="114" cy="136" rx="76" ry="11" fill="#C9B5F5" opacity="0.28" />

      {/* Daun pastel mint di kiri */}
      <path d="M40 124C34 104 20 88 22 68C38 74 48 92 48 124H40Z" fill="#D5F3F0" />
      <path d="M46 124C44 106 38 92 46 78C56 90 54 108 52 124H46Z" fill="#BCE8E3" opacity="0.7" />

      {/* Kartu & lembaran uang menyembul */}
      <g transform="rotate(-12 100 58)">
        <rect x="64" y="34" width="76" height="44" rx="10" fill={`url(#wi-card-${uid})`} />
        <rect x="74" y="45" width="22" height="5" rx="2.5" fill="#FFFFFF" opacity="0.7" />
        <circle cx="122" cy="48" r="5" fill="#FFE1EB" opacity="0.9" />
      </g>
      <g transform="rotate(-3 110 56)">
        <rect x="86" y="34" width="60" height="38" rx="9" fill="#FFE5CE" />
        <rect x="94" y="44" width="18" height="4" rx="2" fill="#FFFFFF" opacity="0.7" />
      </g>

      {/* Badan dompet lavender lembut */}
      <rect x="44" y="60" width="112" height="72" rx="22" fill={`url(#wi-body-${uid})`} />
      {/* Pantulan cahaya halus di tepi atas */}
      <path d="M64 65H136" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.4" />
      {/* Lekukan bawah halus */}
      <path d="M44 108C44 121.3 54.7 132 68 132H134C147.3 132 156 121.3 156 108V104C156 116 146 126 134 126H68C55 126 44 116 44 104V108Z" fill="#8C76CE" opacity="0.3" />

      {/* Pengait samping */}
      <rect x="122" y="83" width="42" height="27" rx="13.5" fill="#B29BE8" />
      <rect x="122" y="83" width="42" height="12" rx="6" fill="#FFFFFF" opacity="0.18" />
      <circle cx="136" cy="96.5" r="5.5" fill="#FAF9FF" />

      {/* Tumpukan koin emas pastel di kanan bawah */}
      <path d="M148 122V130C148 133.9 156.5 137 167 137C177.5 137 186 133.9 186 130V122" fill="#E8B968" />
      <ellipse cx="167" cy="122" rx="19" ry="7" fill={`url(#wi-coin-${uid})`} />
      <path d="M148 112V120C148 123.9 156.5 127 167 127C177.5 127 186 123.9 186 120V112" fill="#E8B968" />
      <ellipse cx="167" cy="112" rx="19" ry="7" fill={`url(#wi-coin-${uid})`} />
      <path d="M148 102V110C148 113.9 156.5 117 167 117C177.5 117 186 113.9 186 110V102" fill="#ECC176" />
      <ellipse cx="167" cy="102" rx="19" ry="7" fill="#FFF3D4" />

      {/* Koin kecil mengambang */}
      <circle cx="164" cy="48" r="10" fill="#FFE7B3" opacity="0.9" />
      <circle cx="164" cy="48" r="6" fill="#F6CD7E" opacity="0.45" />

      {/* Sparkle lembut */}
      <path d="M178 68L180 74L186 76L180 78L178 84L176 78L170 76L176 74L178 68Z" fill="#FFD3A3" />
      <path d="M56 30L57.5 34.5L62 36L57.5 37.5L56 42L54.5 37.5L50 36L54.5 34.5L56 30Z" fill="#FFE1EB" />
      <circle cx="144" cy="24" r="3" fill="#B8C9FF" />
    </svg>
  );
}

/** Tas belanja soft pastel (untuk kartu Total Pengeluaran). */
export function ShoppingBagIllustration({ className }: IllustrationProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 96 96" fill="none" className={cn("h-auto w-full select-none", className)} aria-hidden>
      <defs>
        <linearGradient id={`sb-${uid}`} x1="20" y1="28" x2="76" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E4D8FF" />
          <stop offset="100%" stopColor="#BBA6EE" />
        </linearGradient>
      </defs>
      <ellipse cx="48" cy="80" rx="28" ry="6" fill="#C9B5F5" opacity="0.3" />
      <path d="M36 32C36 22 41.4 16 48 16C54.6 16 60 22 60 32" stroke="#A68EE0" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M26 30H70L75 76C75.3 78.8 73 81 70 81H26C23 81 20.7 78.8 21 76L26 30Z" fill={`url(#sb-${uid})`} />
      <path d="M32 35H64" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      <path d="M58 30L63 76C63.2 78.5 61 81 58.5 81H70C73 81 75.3 78.8 75 76L70 30H58Z" fill="#9E87DC" opacity="0.28" />
    </svg>
  );
}

/** Grafik batang mint lembut (untuk kartu Saldo Saat Ini & Pemasukan). */
export function BarsIllustration({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 96 84" fill="none" className={cn("h-auto w-full select-none", className)} aria-hidden>
      <ellipse cx="48" cy="74" rx="34" ry="6" fill="#9EDAD3" opacity="0.35" />
      <rect x="18" y="46" width="14" height="28" rx="5" fill="#B5E6E1" />
      <rect x="41" y="34" width="14" height="40" rx="5" fill="#96DAD2" />
      <rect x="64" y="18" width="14" height="56" rx="5" fill="#77C9C0" />
      <circle cx="24" cy="30" r="3" fill="#B8C9FF" opacity="0.7" />
      <circle cx="54" cy="18" r="2.5" fill="#FFE1EB" />
    </svg>
  );
}

/** Papan target soft pastel (untuk kartu Anggaran Bulan Ini). */
export function TargetIllustration({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 96 96" fill="none" className={cn("h-auto w-full select-none", className)} aria-hidden>
      <ellipse cx="48" cy="82" rx="26" ry="6" fill="#B8C9FF" opacity="0.35" />
      <circle cx="48" cy="48" r="30" fill="#B8C9FF" />
      <circle cx="48" cy="48" r="22" fill="#FAF9FF" />
      <circle cx="48" cy="48" r="14" fill="#9EA9EC" />
      <circle cx="48" cy="48" r="6" fill="#FFE1EB" />
      {/* Panah lembut */}
      <line x1="76" y1="20" x2="50" y2="46" stroke="#25264B" strokeWidth="3.2" strokeLinecap="round" opacity="0.7" />
      <path d="M72 16L80 18L78 26" fill="#B8C9FF" />
    </svg>
  );
}

/** Celengan babi soft pink dengan koin emas (untuk halaman Tabungan). */
export function PiggyBankIllustration({ className }: IllustrationProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 180 140" fill="none" className={cn("h-auto w-full select-none", className)} aria-hidden>
      <defs>
        <linearGradient id={`pg-${uid}`} x1="42" y1="44" x2="136" y2="118" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0F5" />
          <stop offset="60%" stopColor="#FFD8E6" />
          <stop offset="100%" stopColor="#F5BBD1" />
        </linearGradient>
      </defs>
      <ellipse cx="92" cy="122" rx="52" ry="9" fill="#E4B8CA" opacity="0.32" />
      {/* Kaki */}
      <rect x="64" y="102" width="14" height="18" rx="6" fill="#F0B1CA" />
      <rect x="104" y="102" width="14" height="18" rx="6" fill="#F0B1CA" />
      {/* Telinga */}
      <ellipse cx="68" cy="54" rx="10" ry="14" transform="rotate(-18 68 54)" fill="#F5BFD5" />
      {/* Badan */}
      <ellipse cx="92" cy="80" rx="44" ry="34" fill={`url(#pg-${uid})`} />
      {/* Moncong */}
      <ellipse cx="48" cy="82" rx="12" ry="14" fill="#F7C7DA" />
      <circle cx="44.5" cy="80" r="2.2" fill="#25264B" opacity="0.45" />
      <circle cx="51" cy="80" r="2.2" fill="#25264B" opacity="0.45" />
      {/* Mata ramah */}
      <circle cx="67" cy="70" r="3" fill="#25264B" opacity="0.7" />
      {/* Pipi */}
      <ellipse cx="61" cy="80" rx="5.5" ry="3.2" fill="#FFA8C8" opacity="0.55" />
      {/* Celah koin */}
      <rect x="82" y="49" width="22" height="4.5" rx="2.25" fill="#B57B96" opacity="0.45" />
      {/* Koin masuk */}
      <circle cx="93" cy="30" r="14" fill="#FFE6A8" />
      <circle cx="93" cy="30" r="9.5" fill="#F5C974" opacity="0.45" />
      {/* Ekor keriting */}
      <path d="M135 76C143 74 146 66 140 64C135 63 135 71 142 71" stroke="#F0B1CA" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      {/* Sparkle */}
      <path d="M142 36L143.5 40.5L148 42L143.5 43.5L142 48L140.5 43.5L136 42L140.5 40.5L142 36Z" fill="#FFD6A5" />
      <circle cx="48" cy="36" r="3.5" fill="#D5F3F0" />
    </svg>
  );
}

/** Tumpukan koin soft pastel (tetap diekspor untuk kompatibilitas). */
export function CoinsIllustration({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 180 140" fill="none" className={cn("h-auto w-full select-none", className)} aria-hidden>
      <ellipse cx="90" cy="118" rx="64" ry="12" fill="#C9B5F5" opacity="0.25" />
      {/* Kiri Soft Blue */}
      <path d="M36 92V106C36 111 47 115 60 115C73 115 84 111 84 106V92" fill="#9EB4F7" />
      <ellipse cx="60" cy="92" rx="24" ry="9" fill="#B8C9FF" />
      <path d="M36 78V92C36 97 47 101 60 101C73 101 84 97 84 92V78" fill="#A6BBFA" />
      <ellipse cx="60" cy="78" rx="24" ry="9" fill="#DCE5FF" />
      {/* Kanan Lavender */}
      <path d="M84 94V110C84 115.5 96.5 120 112 120C127.5 120 140 115.5 140 110V94" fill="#AE97E8" />
      <ellipse cx="112" cy="94" rx="28" ry="10" fill="#C9B5F5" />
      <path d="M84 78V94C84 99.5 96.5 104 112 104C127.5 104 140 99.5 140 94V78" fill="#B8A3EE" />
      <ellipse cx="112" cy="78" rx="28" ry="10" fill="#E4D8FF" />
      <path d="M84 62V78C84 83.5 96.5 88 112 88C127.5 88 140 83.5 140 78V62" fill="#C4B0F3" />
      <ellipse cx="112" cy="62" rx="28" ry="10" fill="#F3EEFF" />
      {/* Koin emas melayang */}
      <circle cx="88" cy="36" r="15" fill="#FFE6A8" />
      <circle cx="88" cy="36" r="9.5" fill="#F5C974" opacity="0.45" />
      <path d="M136 28L137.5 32.5L142 34L137.5 35.5L136 40L134.5 35.5L130 34L134.5 32.5L136 28Z" fill="#FFE1EB" />
      <circle cx="46" cy="48" r="4" fill="#D5F3F0" />
    </svg>
  );
}

/** Alias toples tabungan — kini menampilkan celengan pastel lucu sesuai referensi. */
export const SavingsIllustration = PiggyBankIllustration;

/** Kalender pastel lembut (untuk kartu Total Anggaran). */
export function CalendarIllustration({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 96 96" fill="none" className={cn("h-auto w-full select-none", className)} aria-hidden>
      <ellipse cx="48" cy="82" rx="30" ry="6" fill="#C9B5F5" opacity="0.3" />
      <rect x="18" y="24" width="60" height="54" rx="12" fill="#FFFFFF" />
      <path d="M18 36C18 29.4 23.4 24 30 24H66C72.6 24 78 29.4 78 36V40H18V36Z" fill="#C9B5F5" />
      <rect x="30" y="16" width="6" height="14" rx="3" fill="#A68EE0" />
      <rect x="60" y="16" width="6" height="14" rx="3" fill="#A68EE0" />
      <rect x="28" y="50" width="9" height="8" rx="2.5" fill="#E4D8FF" />
      <rect x="43" y="50" width="9" height="8" rx="2.5" fill="#B8C9FF" />
      <rect x="58" y="50" width="9" height="8" rx="2.5" fill="#E4D8FF" />
      <rect x="28" y="63" width="9" height="8" rx="2.5" fill="#D5F3F0" />
      <rect x="43" y="63" width="9" height="8" rx="2.5" fill="#FFE1EB" />
      <rect x="58" y="63" width="9" height="8" rx="2.5" fill="#E4D8FF" />
    </svg>
  );
}

/** Tanaman kecil tumbuh dari pot koin (simbol perkembangan finansial). */
export function GrowthPlantIllustration({ className }: IllustrationProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 112 104" fill="none" className={cn("h-auto w-full select-none", className)} aria-hidden>
      <defs>
        <linearGradient id={`gp-pot-${uid}`} x1="34" y1="62" x2="78" y2="92" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE1EB" />
          <stop offset="100%" stopColor="#F0BED0" />
        </linearGradient>
        <linearGradient id={`gp-leaf-${uid}`} x1="30" y1="20" x2="82" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D5F3F0" />
          <stop offset="100%" stopColor="#8FD4CC" />
        </linearGradient>
      </defs>
      <ellipse cx="56" cy="92" rx="30" ry="6" fill="#C9B5F5" opacity="0.28" />
      {/* Batang lembut */}
      <path d="M56 64V36" stroke="#7CC4BC" strokeWidth="4" strokeLinecap="round" />
      {/* Daun kiri */}
      <path d="M56 49C42 49 32 41 31 29C44 29 55 37 56 49Z" fill={`url(#gp-leaf-${uid})`} />
      {/* Daun kanan */}
      <path d="M56 43C70 42 80 34 82 22C69 22 57 30 56 43Z" fill="#9EDAD3" />
      {/* Tunas atas berupa koin pastel */}
      <circle cx="56" cy="21" r="9.5" fill="#FFE6A8" />
      <circle cx="56" cy="21" r="5.5" fill="#F5C974" opacity="0.45" />
      {/* Pot pastel */}
      <path d="M37 64H75L70 89C69.6 91 67.8 92 65.8 92H46.2C44.2 92 42.4 91 42 89L37 64Z" fill={`url(#gp-pot-${uid})`} />
      <rect x="33" y="59" width="46" height="9" rx="4.5" fill="#FFD1E0" />
      <path d="M41 61.5H71" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
      {/* Sparkle lembut */}
      <path d="M84 44L85 47L88 48L85 49L84 52L83 49L80 48L83 47L84 44Z" fill="#C9B5F5" />
      <circle cx="28" cy="52" r="3" fill="#B8C9FF" opacity="0.8" />
    </svg>
  );
}

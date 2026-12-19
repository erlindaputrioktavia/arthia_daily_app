import { useId } from "react";
import { cn } from "@/lib/utils";

interface ArthiaLogoProps {
  /** Ukuran ikon dompet */
  size?: "sm" | "md" | "lg";
  /** Tampilkan wordmark teks "Arthia Daily" */
  showText?: boolean;
  /** Tampilkan subtitle singkat di bawah nama brand */
  showSubtitle?: boolean;
  /** Susun vertikal (ikon di atas teks, seperti header sidebar & login referensi) */
  stacked?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: "h-8 w-8", title: "text-base", sub: "text-[10px]" },
  md: { icon: "h-11 w-11", title: "text-lg", sub: "text-[11px]" },
  lg: { icon: "h-16 w-16", title: "text-3xl", sub: "text-xs" },
};

/** Logo dompet soft-pastel & wordmark Arthia Daily sesuai referensi visual. */
export function ArthiaLogo({
  size = "md",
  showText = true,
  showSubtitle = false,
  stacked = false,
  className,
}: ArthiaLogoProps) {
  const uid = useId().replace(/:/g, "");
  const s = SIZE_MAP[size];

  return (
    <div
      className={cn(
        "inline-flex items-center",
        stacked ? "flex-col gap-2 text-center" : "gap-2.5",
        className
      )}
    >
      <span className={cn("relative flex shrink-0 items-center justify-center", s.icon)} aria-hidden>
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full drop-shadow-[0_6px_12px_rgba(162,143,230,0.35)]">
          <defs>
            <linearGradient id={`w-body-${uid}`} x1="10" y1="20" x2="54" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D6C7FB" />
              <stop offset="100%" stopColor="#B3A0EB" />
            </linearGradient>
            <linearGradient id={`w-card-${uid}`} x1="16" y1="10" x2="48" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#B8C9FF" />
              <stop offset="100%" stopColor="#94ADFF" />
            </linearGradient>
            <linearGradient id={`w-clasp-${uid}`} x1="38" y1="30" x2="56" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C9B5F5" />
              <stop offset="100%" stopColor="#9E8AE3" />
            </linearGradient>
          </defs>
          {/* Lembar uang / kartu lembut di belakang */}
          <g transform="rotate(-11 32 22)">
            <rect x="17" y="13" width="30" height="19" rx="5" fill={`url(#w-card-${uid})`} />
            <rect x="21" y="18" width="12" height="3" rx="1.5" fill="#FAF9FF" opacity="0.75" />
          </g>
          <g transform="rotate(-4 34 22)">
            <rect x="22" y="14" width="26" height="17" rx="4.5" fill="#D5F3F0" />
          </g>
          {/* Badan dompet lineless soft shaded */}
          <rect x="9" y="22" width="44" height="31" rx="10" fill={`url(#w-body-${uid})`} />
          {/* Highlight atas lembut */}
          <path d="M18 24H44" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.45" />
          {/* Sisi bawah lebih dalam */}
          <path d="M9 43C9 48.5 13.5 53 19 53H43C48.5 53 53 48.5 53 43V41C53 46.5 48.5 50 43 50H19C13.5 50 9 46.5 9 41V43Z" fill="#9A85E0" opacity="0.35" />
          {/* Pengait samping */}
          <rect x="39" y="31" width="17" height="13" rx="6.5" fill={`url(#w-clasp-${uid})`} />
          <circle cx="45.5" cy="37.5" r="2.8" fill="#FAF9FF" />
          {/* Koin kecil pink lembut di sudut bawah */}
          <circle cx="51" cy="49" r="5" fill="#FFE1EB" />
          <circle cx="51" cy="49" r="2.8" fill="#F9C5D7" opacity="0.6" />
        </svg>
      </span>
      {showText && (
        <div className="min-w-0 leading-tight">
          <span className={cn("block font-bold tracking-tight text-foreground", s.title)}>
            Arthia Daily
          </span>
          {showSubtitle && (
            <span className={cn("mt-0.5 block text-muted-foreground", s.sub)}>
              Catatan keuangan tenang
            </span>
          )}
        </div>
      )}
    </div>
  );
}

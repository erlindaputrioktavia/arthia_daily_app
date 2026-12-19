import { Sparkles } from "lucide-react";
import { ArthiaLogo } from "@/components/brand/ArthiaLogo";
import { WalletIllustration } from "@/components/brand/FinanceIllustrations";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-8 sm:px-6">
      {/* Toggle tema sudut kanan atas */}
      <div className="fixed right-4 top-4 z-20">
        <ThemeToggle />
      </div>

      {/* Kartu split-screen dua kolom sesuai referensi Arthia Daily */}
      <div className="grid w-full max-w-[920px] overflow-hidden rounded-[28px] border border-border/70 bg-card shadow-soft-lg lg:grid-cols-[1.02fr_1fr]">
        {/* Panel kiri pastel (desktop) */}
        <div className="relative hidden flex-col items-center justify-between overflow-hidden bg-gradient-to-br from-[#F1ECFF] via-[#E8E2FF] to-[#E6EDFF] px-10 pb-8 pt-12 text-center dark:from-[#262340] dark:via-[#21203B] dark:to-[#1E233C] lg:flex">
          {/* Dekorasi organic blobs lembut */}
          <span
            className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-pastel-pink/55 blur-2xl dark:bg-pastel-lavender/10"
            aria-hidden
          />
          <span
            className="pointer-events-none absolute -bottom-16 -right-12 h-56 w-56 rounded-full bg-pastel-mint/70 blur-2xl dark:bg-pastel-blue/10"
            aria-hidden
          />
          <Sparkles
            className="pointer-events-none absolute right-8 top-10 h-5 w-5 text-primary/40"
            aria-hidden
          />

          <div className="relative z-10 flex flex-col items-center">
            <ArthiaLogo size="lg" stacked />
            <p className="mt-3 max-w-[260px] text-sm font-medium leading-relaxed text-pastel-ink/75 dark:text-foreground/75">
              Catat, Atur, Wujudkan Rencana Keuanganmu.
            </p>
          </div>

          <div className="relative z-10 mt-6 w-full max-w-[280px]">
            <WalletIllustration />
          </div>
        </div>

        {/* Panel kanan putih (form) */}
        <div className="flex flex-col justify-center bg-card px-6 py-8 sm:px-10 sm:py-10">
          {/* Brand header ringkas khusus mobile */}
          <div className="mb-6 flex flex-col items-center text-center lg:hidden">
            <ArthiaLogo size="md" stacked />
            <p className="mt-1.5 text-xs text-muted-foreground">
              Catat, Atur, Wujudkan Rencana Keuanganmu.
            </p>
          </div>

          {children}
        </div>
      </div>

      <p className="mt-5 text-center text-xs text-muted-foreground">
        Arthia Daily · Pencatatan keuangan harian yang tenang &amp; teratur
      </p>
    </div>
  );
}

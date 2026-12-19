import { Wallet } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 px-4 py-10">
      <div className="mb-6 flex items-center gap-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Wallet className="h-5 w-5" />
        </span>
        <span className="text-xl font-bold tracking-tight">KeuanganKu</span>
      </div>
      {children}
      <p className="mt-6 text-center text-xs text-muted-foreground">
        Spend smarter, live better — catat, atur, dan tumbuhkan uangmu.
      </p>
    </div>
  );
}

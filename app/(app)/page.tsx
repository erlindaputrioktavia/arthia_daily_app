import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  ChevronRight,
  PiggyBank,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  getLatestNotification,
  getLatestTransactions,
  getMonthSummary,
  getSavingsProgress,
  getTotalBalance,
  requireUser,
} from "@/lib/data";
import { formatDateTime, formatMonthLabel, formatRupiah } from "@/lib/format";
import { jakartaMonthRange, toMonthInputValue } from "@/lib/time";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

const LEVEL_BADGE = {
  info: { label: "Info", variant: "info" as const },
  warning: { label: "Peringatan", variant: "warning" as const },
  danger: { label: "Bahaya", variant: "danger" as const },
};

export default async function DashboardPage() {
  const supabase = createClient();
  const user = await requireUser(supabase);

  const { start, end } = jakartaMonthRange();
  const monthKey = toMonthInputValue();

  const [{ data: profile }, totalBalance, summary, latest, savings, latestNotif] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      getTotalBalance(supabase),
      getMonthSummary(supabase, start, end),
      getLatestTransactions(supabase, 10),
      getSavingsProgress(supabase),
      getLatestNotification(supabase),
    ]);

  const emergency = savings.goals.find((g) => g.type === "dana_darurat");
  const tabungan = savings.goals.find((g) => g.type === "tabungan");
  const emSaved = emergency ? savings.savedByGoal[emergency.id] ?? 0 : 0;
  const svSaved = tabungan ? savings.savedByGoal[tabungan.id] ?? 0 : 0;
  const emPct = emergency ? Math.min(100, Math.round((emSaved / emergency.target_amount) * 100)) : 0;
  const svPct = tabungan ? Math.min(100, Math.round((svSaved / tabungan.target_amount) * 100)) : 0;

  const name = profile?.full_name || user.email?.split("@")[0] || "Pengguna";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Halo, {name} 👋</h1>
        <p className="text-sm text-muted-foreground">
          Ringkasan keuanganmu · {formatMonthLabel(monthKey)}
        </p>
      </div>

      {/* Kartu notifikasi anggaran terbaru (FR-6.4) */}
      {latestNotif && (
        <div
          className={cn(
            "flex items-start gap-3 rounded-lg border p-4",
            latestNotif.level === "danger" && "border-danger/40 bg-danger/5",
            latestNotif.level === "warning" && "border-warning/40 bg-warning/5",
            latestNotif.level === "info" && "border-info/40 bg-info/5"
          )}
        >
          <span className="mt-0.5 rounded-full bg-background p-1.5">
            <Bell className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={LEVEL_BADGE[latestNotif.level].variant}>
                {LEVEL_BADGE[latestNotif.level].label}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {formatDateTime(latestNotif.created_at)}
              </span>
              {!latestNotif.is_read && (
                <Badge variant="secondary">Belum dibaca</Badge>
              )}
            </div>
            <p className="mt-1.5 text-sm">{latestNotif.message}</p>
          </div>
          <Link
            href="/anggaran"
            className="hidden shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline sm:flex"
          >
            Lihat anggaran <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* Stat utama (FR-9) */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Saldo
            </CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums">{formatRupiah(totalBalance)}</p>
            <p className="mt-1 text-xs text-muted-foreground">Semua sumber dana aktif</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pemasukan Bulan Ini
            </CardTitle>
            <ArrowDownLeft className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-success">
              {formatRupiah(summary.income)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Sejak tanggal 1 (WIB)</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pengeluaran Bulan Ini
            </CardTitle>
            <ArrowUpRight className="h-4 w-4 text-danger" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-danger">
              {formatRupiah(summary.expense)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Sisa {formatRupiah(summary.income - summary.expense)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Dana darurat & tabungan */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <ShieldCheck className="h-4 w-4 text-primary" /> Dana Darurat
            </CardTitle>
            <span className="text-xs font-semibold text-primary">{emPct}%</span>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-xl font-bold tabular-nums">{formatRupiah(emSaved)}</p>
            <Progress value={emPct} aria-label={`Progres dana darurat ${emPct}%`} />
            <p className="text-xs text-muted-foreground">
              Target {emergency ? formatRupiah(Number(emergency.target_amount)) : "—"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <PiggyBank className="h-4 w-4 text-primary" /> Tabungan
            </CardTitle>
            <span className="text-xs font-semibold text-primary">{svPct}%</span>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-xl font-bold tabular-nums">{formatRupiah(svSaved)}</p>
            <Progress value={svPct} aria-label={`Progres tabungan ${svPct}%`} />
            <p className="text-xs text-muted-foreground">
              Target {tabungan ? formatRupiah(Number(tabungan.target_amount)) : "—"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 10 transaksi terakhir (FR-9) */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Transaksi Terakhir</CardTitle>
          <div className="flex gap-3 text-sm">
            <Link href="/pemasukan" className="text-primary hover:underline">
              Pemasukan
            </Link>
            <Link href="/pengeluaran" className="text-primary hover:underline">
              Pengeluaran
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {latest.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Belum ada transaksi. Mulai catat pemasukan atau pengeluaranmu.
            </p>
          ) : (
            <ul className="divide-y">
              {latest.map((t) => {
                const income = t.type === "income";
                return (
                  <li key={t.id} className="flex items-center gap-3 py-3">
                    <span
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
                        income ? "bg-success/10 text-success" : "bg-danger/10 text-danger"
                      )}
                    >
                      {income ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {t.category?.name ?? (income ? "Pemasukan" : "Pengeluaran")}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {t.source?.name ?? "—"} · {formatDateTime(t.transaction_at)}
                        {t.note ? ` · ${t.note}` : ""}
                      </p>
                    </div>
                    <p
                      className={cn(
                        "shrink-0 text-sm font-semibold tabular-nums",
                        income ? "text-success" : "text-danger"
                      )}
                    >
                      {income ? "+" : "−"}
                      {formatRupiah(Number(t.amount))}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Bell,
  ChevronRight,
  PiggyBank,
  ShieldCheck,
  Target,
  TrendingUp,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  getBudgetsWithSpent,
  getCashflow,
  getCategories,
  getExpenseDistribution,
  getLatestNotification,
  getLatestTransactions,
  getMonthSummary,
  getSavingsProgress,
  getSources,
  getTotalBalance,
  requireUser,
} from "@/lib/data";
import { formatDateTime, formatMonthLabel, formatRupiah } from "@/lib/format";
import { jakartaMonthKey, jakartaMonthRange, jakartaYear, toMonthInputValue } from "@/lib/time";
import { cn, percentOf } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  BarsIllustration,
  CalendarIllustration,
  CoinsIllustration,
  GrowthPlantIllustration,
  ShoppingBagIllustration,
  TargetIllustration,
  WalletIllustration,
} from "@/components/brand/FinanceIllustrations";
import {
  DashboardOverviewChart,
  type OverviewPoint,
} from "@/components/dashboard/DashboardOverviewChart";
import { DashboardCategoryChart } from "@/components/dashboard/DashboardCategoryChart";
import { DashboardQuickActions } from "@/components/dashboard/DashboardQuickActions";
import { getCategoryVisual } from "@/components/dashboard/categoryIcons";

const LEVEL_BADGE = {
  info: { label: "Info", variant: "info" as const },
  warning: { label: "Peringatan", variant: "warning" as const },
  danger: { label: "Bahaya", variant: "danger" as const },
};

const SHORT_MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;

/** Agregasi transaksi bulan berjalan per tanggal (WIB) untuk grafik Financial Overview. */
function buildDailySeries(
  rows: { type: string; amount: number; transaction_at: string }[],
  monthKey: string
): OverviewPoint[] {
  const [y, m] = monthKey.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const buckets = new Map<number, { income: number; expense: number }>();

  for (const r of rows) {
    const day = new Date(new Date(r.transaction_at).getTime() + JAKARTA_OFFSET_MS).getUTCDate();
    const cur = buckets.get(day) ?? { income: 0, expense: 0 };
    if (r.type === "income") cur.income += Number(r.amount);
    else cur.expense += Number(r.amount);
    buckets.set(day, cur);
  }

  return Array.from({ length: daysInMonth }, (_, idx) => {
    const day = idx + 1;
    const b = buckets.get(day);
    return {
      label: String(day),
      pemasukan: b?.income ?? 0,
      pengeluaran: b?.expense ?? 0,
    };
  });
}

function budgetBarColor(pct: number): string {
  if (pct >= 100) return "bg-danger";
  if (pct >= 80) return "bg-warning";
  if (pct >= 50) return "bg-[#8FA6F5]";
  return "bg-[#79C7BE]";
}

export default async function DashboardPage() {
  const supabase = createClient();
  const user = await requireUser(supabase);

  const { start, end } = jakartaMonthRange();
  const monthKey = toMonthInputValue();
  const monthDate = jakartaMonthKey();
  const year = jakartaYear();

  const [
    { data: profile },
    totalBalance,
    summary,
    latest,
    savings,
    latestNotif,
    budgets,
    distribution,
    cashflow,
    sources,
    categories,
    { data: monthTxRows },
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    getTotalBalance(supabase),
    getMonthSummary(supabase, start, end),
    getLatestTransactions(supabase, 10),
    getSavingsProgress(supabase),
    getLatestNotification(supabase),
    getBudgetsWithSpent(supabase, monthDate, start, end),
    getExpenseDistribution(supabase, monthDate),
    getCashflow(supabase, year),
    getSources(supabase),
    getCategories(supabase),
    supabase
      .from("transactions")
      .select("type, amount, transaction_at")
      .gte("transaction_at", start.toISOString())
      .lt("transaction_at", end.toISOString()),
  ]);

  const monthLabel = formatMonthLabel(monthKey);
  const name = profile?.full_name || user.email?.split("@")[0] || "Pengguna";

  // Seri grafik Financial Overview (data asli dari Supabase)
  const monthlySeries = buildDailySeries(
    (monthTxRows ?? []) as { type: string; amount: number; transaction_at: string }[],
    monthKey
  );
  const yearlySeries: OverviewPoint[] = cashflow.map((c) => ({
    label: SHORT_MONTHS[c.month - 1] ?? String(c.month),
    pemasukan: Number(c.income),
    pengeluaran: Number(c.expense),
  }));

  // Ringkasan anggaran bulan ini (prioritaskan anggaran total jika ada agar tidak dobel hitung)
  const totalBudgetRow = budgets.find((b) => b.budget.category_id === null);
  const categoryBudgetRows = budgets.filter((b) => b.budget.category_id !== null);
  const hasBudget = budgets.length > 0;
  const budgetLimit = totalBudgetRow
    ? Number(totalBudgetRow.budget.amount_limit)
    : categoryBudgetRows.reduce((s, b) => s + Number(b.budget.amount_limit), 0);
  const budgetSpent = totalBudgetRow
    ? totalBudgetRow.spent
    : categoryBudgetRows.reduce((s, b) => s + b.spent, 0);
  const budgetRemaining = budgetLimit - budgetSpent;
  const budgetPct = hasBudget ? percentOf(budgetSpent, budgetLimit) : 0;

  // Target tabungan (Dana Darurat, Tabungan, & custom goals)
  const emergency = savings.goals.find((g) => g.type === "dana_darurat");
  const tabungan = savings.goals.find((g) => g.type === "tabungan");
  const customGoals = savings.goals.filter((g) => g.type === "lainnya");

  const emTarget = emergency ? Number(emergency.target_amount) : 0;
  const svTarget = tabungan ? Number(tabungan.target_amount) : 0;
  const emSaved = emergency ? savings.savedByGoal[emergency.id] ?? 0 : 0;
  const svSaved = tabungan ? savings.savedByGoal[tabungan.id] ?? 0 : 0;
  const emReady = emTarget > 1;
  const svReady = svTarget > 1;
  const emPct = emReady ? Math.min(100, Math.round((emSaved / emTarget) * 100)) : 0;
  const svPct = svReady ? Math.min(100, Math.round((svSaved / svTarget) * 100)) : 0;

  return (
    <div className="space-y-6">
      {/* 1. Header sapaan personal */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
            Halo, {name}! <span aria-hidden>👋</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Semoga harimu menyenangkan dan keuanganmu semakin teratur!
          </p>
        </div>
        <span className="inline-flex items-center rounded-full border border-border/80 bg-card/85 px-3.5 py-1.5 text-xs font-semibold text-foreground/80 shadow-sm">
          Periode · {monthLabel}
        </span>
      </div>

      {/* Banner notifikasi anggaran terbaru (tetap dipertahankan) */}
      {latestNotif && (
        <div
          className={cn(
            "flex items-start gap-3 rounded-2xl border p-4 shadow-sm",
            latestNotif.level === "danger" &&
              "border-pastel-pink bg-[hsl(var(--surface-pink))] dark:border-danger/30 dark:bg-danger/10",
            latestNotif.level === "warning" &&
              "border-amber-200/80 bg-amber-50/80 dark:border-warning/30 dark:bg-warning/10",
            latestNotif.level === "info" &&
              "border-pastel-blue bg-[hsl(var(--surface-blue))] dark:border-info/30 dark:bg-info/10"
          )}
        >
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/85 text-foreground shadow-sm dark:bg-card">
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
              {!latestNotif.is_read && <Badge variant="secondary">Belum dibaca</Badge>}
            </div>
            <p className="mt-1.5 text-sm leading-snug text-foreground/90">{latestNotif.message}</p>
          </div>
          <Link
            href="/anggaran"
            className="hidden shrink-0 items-center gap-1 self-center rounded-xl bg-white/80 px-3 py-1.5 text-xs font-semibold text-primary shadow-sm transition-colors hover:bg-white sm:inline-flex dark:bg-card"
          >
            Lihat anggaran <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* 2. Kartu Ringkasan Keuangan Pastel (4 kartu harmonis sesuai referensi) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Total Pemasukan — Lavender */}
        <Link
          href="/pemasukan"
          className="group relative overflow-hidden rounded-3xl bg-[hsl(var(--surface-lavender))] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft dark:bg-secondary/65"
        >
          <div className="relative z-10 flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-pastel-ink/70 dark:text-foreground/75">
                Total Pemasukan
              </p>
              <p className="mt-1.5 text-xl font-bold tracking-tight tabular-nums text-pastel-ink dark:text-foreground">
                {formatRupiah(summary.income)}
              </p>
            </div>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/80 text-primary shadow-sm dark:bg-card/80">
              <ArrowDownLeft className="h-4 w-4" />
            </span>
          </div>
          <div className="relative z-10 mt-6 flex items-end justify-between">
            <span className="text-[11px] font-medium text-pastel-ink/60 dark:text-muted-foreground">
              Bulan ini (WIB)
            </span>
          </div>
          <div className="pointer-events-none absolute -bottom-2 right-1 w-24 opacity-95 transition-transform duration-300 group-hover:scale-105">
            <WalletIllustration />
          </div>
        </Link>

        {/* Total Pengeluaran — Soft Pink */}
        <Link
          href="/pengeluaran"
          className="group relative overflow-hidden rounded-3xl bg-[hsl(var(--surface-pink))] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft dark:bg-danger/15"
        >
          <div className="relative z-10 flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-pastel-ink/70 dark:text-foreground/75">
                Total Pengeluaran
              </p>
              <p className="mt-1.5 text-xl font-bold tracking-tight tabular-nums text-pastel-ink dark:text-foreground">
                {formatRupiah(summary.expense)}
              </p>
            </div>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/80 text-danger shadow-sm dark:bg-card/80">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <div className="relative z-10 mt-6 flex items-end justify-between">
            <span className="text-[11px] font-medium text-pastel-ink/60 dark:text-muted-foreground">
              Sisa {formatRupiah(summary.income - summary.expense)}
            </span>
          </div>
          <div className="pointer-events-none absolute -bottom-1 right-2 w-[74px] opacity-95 transition-transform duration-300 group-hover:scale-105">
            <ShoppingBagIllustration />
          </div>
        </Link>

        {/* Saldo Saat Ini — Soft Mint */}
        <Link
          href="/sumber-dana"
          className="group relative overflow-hidden rounded-3xl bg-[hsl(var(--surface-mint))] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft dark:bg-success/15"
        >
          <div className="relative z-10 flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-pastel-ink/70 dark:text-foreground/75">
                Saldo Saat Ini
              </p>
              <p className="mt-1.5 text-xl font-bold tracking-tight tabular-nums text-pastel-ink dark:text-foreground">
                {formatRupiah(totalBalance)}
              </p>
            </div>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/80 text-success shadow-sm dark:bg-card/80">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <div className="relative z-10 mt-6 flex items-end justify-between">
            <span className="text-[11px] font-medium text-pastel-ink/60 dark:text-muted-foreground">
              Semua sumber aktif
            </span>
          </div>
          <div className="pointer-events-none absolute -bottom-1 right-2 w-[76px] opacity-95 transition-transform duration-300 group-hover:scale-105">
            <BarsIllustration />
          </div>
        </Link>

        {/* Anggaran Bulan Ini — Soft Blue */}
        <Link
          href="/anggaran"
          className="group relative overflow-hidden rounded-3xl bg-[hsl(var(--surface-blue))] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft dark:bg-info/15"
        >
          <div className="relative z-10 flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-pastel-ink/70 dark:text-foreground/75">
                Anggaran Bulan Ini
              </p>
              <p className="mt-1.5 text-xl font-bold tracking-tight tabular-nums text-pastel-ink dark:text-foreground">
                {hasBudget ? formatRupiah(budgetLimit) : "Belum diatur"}
              </p>
            </div>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/80 text-info shadow-sm dark:bg-card/80">
              <Target className="h-4 w-4" />
            </span>
          </div>
          <div className="relative z-10 mt-6 flex items-end justify-between">
            <span className="text-[11px] font-medium text-pastel-ink/60 dark:text-muted-foreground">
              {hasBudget ? `Terpakai ${budgetPct}%` : "Atur batas belanja"}
            </span>
          </div>
          <div className="pointer-events-none absolute -bottom-2 right-2 w-[74px] opacity-95 transition-transform duration-300 group-hover:scale-105">
            <TargetIllustration />
          </div>
        </Link>
      </div>

      {/* 3. Financial Overview & Kategori Pengeluaran */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold">Ringkasan Keuangan</CardTitle>
          </CardHeader>
          <CardContent>
            <DashboardOverviewChart
              monthlyData={monthlySeries}
              yearlyData={yearlySeries}
              monthLabel={monthLabel}
              year={year}
            />
          </CardContent>
        </Card>

        <Card className="flex flex-col lg:col-span-5">
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-base font-bold">Kategori Pengeluaran</CardTitle>
            <Link
              href="/analisis"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Detail <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-center">
            <DashboardCategoryChart data={distribution} />
          </CardContent>
        </Card>
      </div>

      {/* 4. Budget Overview & Financial Goals */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Budget Overview */}
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-base font-bold">Ringkasan Anggaran</CardTitle>
            <Link
              href="/anggaran"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Kelola <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {!hasBudget ? (
              <div className="flex flex-col items-center gap-2 rounded-2xl bg-muted/35 px-4 py-7 text-center">
                <CalendarIllustration className="w-16" />
                <p className="text-sm font-medium text-foreground">
                  Belum ada anggaran untuk {monthLabel}
                </p>
                <p className="max-w-xs text-xs text-muted-foreground">
                  Tetapkan anggaran agar pengingat otomatis membantu menjaga pengeluaran harianmu.
                </p>
                <Link
                  href="/anggaran"
                  className="mt-1 inline-flex items-center gap-1 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-soft hover:opacity-95"
                >
                  Atur Anggaran <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-2xl bg-[hsl(var(--surface-blue))] p-3 dark:bg-info/15">
                    <p className="text-[11px] font-medium text-muted-foreground">Total</p>
                    <p className="mt-0.5 truncate text-xs font-bold tabular-nums text-foreground sm:text-sm">
                      {formatRupiah(budgetLimit)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[hsl(var(--surface-pink))] p-3 dark:bg-danger/15">
                    <p className="text-[11px] font-medium text-muted-foreground">Terpakai</p>
                    <p className="mt-0.5 truncate text-xs font-bold tabular-nums text-foreground sm:text-sm">
                      {formatRupiah(budgetSpent)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[hsl(var(--surface-mint))] p-3 dark:bg-success/15">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      {budgetRemaining < 0 ? "Melebihi" : "Sisa"}
                    </p>
                    <p
                      className={cn(
                        "mt-0.5 truncate text-xs font-bold tabular-nums sm:text-sm",
                        budgetRemaining < 0 ? "text-danger" : "text-success"
                      )}
                    >
                      {formatRupiah(Math.abs(budgetRemaining))}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-muted-foreground">
                      {totalBudgetRow ? "Anggaran total bulan ini" : "Akumulasi anggaran kategori"}
                    </span>
                    <span className="font-bold tabular-nums text-foreground">{budgetPct}%</span>
                  </div>
                  <Progress
                    value={Math.min(100, budgetPct)}
                    className="h-2.5 bg-muted"
                    indicatorClassName={budgetBarColor(budgetPct)}
                    aria-label={`Anggaran terpakai ${budgetPct}%`}
                  />
                </div>

                {categoryBudgetRows.length > 0 && (
                  <div className="space-y-2.5 border-t border-border/60 pt-3">
                    {categoryBudgetRows.slice(0, 3).map((row) => {
                      const pct = percentOf(row.spent, Number(row.budget.amount_limit));
                      return (
                        <div key={row.budget.id} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="truncate font-medium text-foreground">
                              {row.category?.name ?? "Kategori"}
                            </span>
                            <span className="shrink-0 tabular-nums text-muted-foreground">
                              {formatRupiah(row.spent)} ·{" "}
                              <strong className="text-foreground">{pct}%</strong>
                            </span>
                          </div>
                          <Progress
                            value={Math.min(100, pct)}
                            className="h-1.5 bg-muted"
                            indicatorClassName={budgetBarColor(pct)}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Financial Goals */}
        <Card className="relative overflow-hidden">
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base font-bold">Target Tabungan</CardTitle>
            </div>
            <Link
              href="/tabungan"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Lihat Semua <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {/* Dana Darurat */}
            <div className="rounded-2xl bg-[hsl(var(--surface-lavender))]/75 p-4 dark:bg-secondary/50">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/85 text-primary shadow-sm dark:bg-card">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  Dana Darurat
                </span>
                <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-bold tabular-nums text-primary dark:bg-card">
                  {emReady ? `${emPct}%` : "—"}
                </span>
              </div>
              <p className="mt-2.5 text-lg font-bold tabular-nums text-foreground">
                {formatRupiah(emSaved)}
              </p>
              <Progress
                value={emPct}
                className="mt-2 h-2 bg-white/70 dark:bg-muted"
                indicatorClassName="bg-primary"
                aria-label={`Progres dana darurat ${emPct}%`}
              />
              <p className="mt-1.5 text-xs text-muted-foreground">
                {emReady
                  ? `Target ${formatRupiah(emTarget)}`
                  : "Catat pemasukan untuk menghitung target otomatis"}
              </p>
            </div>

            {/* Tabungan Utama */}
            <div className="rounded-2xl bg-[hsl(var(--surface-mint))]/80 p-4 dark:bg-success/15">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/85 text-success shadow-sm dark:bg-card">
                    <PiggyBank className="h-4 w-4" />
                  </span>
                  Tabungan
                </span>
                <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-bold tabular-nums text-success dark:bg-card">
                  {svReady ? `${svPct}%` : "—"}
                </span>
              </div>
              <p className="mt-2.5 text-lg font-bold tabular-nums text-foreground">
                {formatRupiah(svSaved)}
              </p>
              <Progress
                value={svPct}
                className="mt-2 h-2 bg-white/70 dark:bg-muted"
                indicatorClassName="bg-[#66BFB5]"
                aria-label={`Progres tabungan ${svPct}%`}
              />
              <p className="mt-1.5 text-xs text-muted-foreground">
                {svReady
                  ? `Target ${formatRupiah(svTarget)}`
                  : "Catat pemasukan untuk menghitung target otomatis"}
              </p>
            </div>

            {/* Highlight target tambahan */}
            <Link
              href="/tabungan"
              className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background/60 px-4 py-3 transition-colors hover:bg-muted/50"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-foreground">
                  {customGoals.length > 0
                    ? `${customGoals.length} target tambahan aktif`
                    : "Punya tujuan impian?"}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {customGoals.length > 0
                    ? customGoals.map((g) => g.name).join(", ")
                    : "Tambahkan target seperti liburan atau perangkat baru."}
                </p>
              </div>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-pastel-blue/55 text-info">
                <ChevronRight className="h-4 w-4" />
              </span>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* 5. Recent Transactions & Quick Actions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-base font-bold">Transaksi Terbaru</CardTitle>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <Link href="/pemasukan" className="text-success hover:underline">
                Pemasukan
              </Link>
              <Link href="/pengeluaran" className="text-danger hover:underline">
                Pengeluaran
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {latest.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-2xl bg-muted/35 px-4 py-8 text-center">
                <CoinsIllustration className="w-28" />
                <p className="text-sm font-medium text-foreground">Belum ada transaksi</p>
                <p className="text-xs text-muted-foreground">
                  Mulai catat pemasukan atau pengeluaran pertamamu di panel Quick Actions.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border/60">
                {latest.map((t) => {
                  const income = t.type === "income";
                  const visual = getCategoryVisual(t.category?.name, t.type);
                  const CatIcon = visual.icon;
                  return (
                    <li
                      key={t.id}
                      className="flex items-center gap-3 py-3 transition-colors first:pt-1 last:pb-1"
                    >
                      <span
                        className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl",
                          visual.bgClass,
                          visual.textClass
                        )}
                      >
                        <CatIcon className="h-[18px] w-[18px]" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {t.note || t.category?.name || (income ? "Pemasukan" : "Pengeluaran")}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {formatDateTime(t.transaction_at)} ·{" "}
                          {t.category?.name ?? (income ? "Pemasukan" : "Pengeluaran")}
                          {t.source?.name ? ` · ${t.source.name}` : ""}
                        </p>
                      </div>
                      <p
                        className={cn(
                          "shrink-0 text-sm font-bold tabular-nums",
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

        <div className="space-y-4 lg:col-span-5">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <DashboardQuickActions sources={sources} categories={categories} />
            </CardContent>
          </Card>

          {/* Ringkasan kecil arus kas bersih bulan ini */}
          <Card className="bg-gradient-to-br from-[hsl(var(--surface-blue))]/80 via-card to-[hsl(var(--surface-lavender))]/60">
            <CardContent className="flex items-center justify-between gap-4 p-5">
              <div>
                <p className="text-xs font-semibold text-muted-foreground">
                  Selisih Bersih Bulan Ini
                </p>
                <p
                  className={cn(
                    "mt-1 text-xl font-bold tabular-nums",
                    summary.income - summary.expense >= 0 ? "text-success" : "text-danger"
                  )}
                >
                  {summary.income - summary.expense >= 0 ? "+" : "−"}
                  {formatRupiah(Math.abs(summary.income - summary.expense))}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {summary.income - summary.expense >= 0
                    ? "Arus kasmu sedang positif bulan ini."
                    : "Pengeluaranmu melebihi pemasukan bulan ini."}
                </p>
              </div>
              <GrowthPlantIllustration className="w-20 shrink-0" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

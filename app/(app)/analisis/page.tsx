import type { Metadata } from "next";
import { Check, CircleDollarSign, LineChart, PiggyBank, ShieldCheck, TrendingUp } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  getCashflow,
  getExpenseDistribution,
  getFinancialHealth,
  getMonthSummary,
  requireUser,
} from "@/lib/data";
import { formatMonthLabel, formatRupiah } from "@/lib/format";
import { jakartaMonthRange, monthKeyToRange, toMonthInputValue } from "@/lib/time";
import { cn, percentOf } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CashflowChart } from "@/components/charts/CashflowChart";
import { ExpensePieChart } from "@/components/charts/ExpensePieChart";
import { YearPicker } from "@/components/YearPicker";
import { MonthPicker } from "@/components/MonthPicker";

export const metadata: Metadata = { title: "Analisis" };

function scoreLabel(score: number) {
  if (score >= 70) return { label: "Sehat", variant: "success" as const };
  if (score >= 40) return { label: "Cukup Sehat", variant: "warning" as const };
  return { label: "Perlu Perhatian", variant: "danger" as const };
}

const STAGES = [
  { key: "dana_darurat", label: "Dana Darurat", icon: ShieldCheck },
  { key: "tabungan", label: "Tabungan", icon: PiggyBank },
  { key: "investasi", label: "Investasi", icon: TrendingUp },
];

export default async function AnalisisPage({
  searchParams,
}: {
  searchParams: { tahun?: string; bulan?: string };
}) {
  const supabase = createClient();
  await requireUser(supabase);

  const currentYear = new Date().getFullYear();
  const year =
    typeof searchParams.tahun === "string" && /^\d{4}$/.test(searchParams.tahun)
      ? Number(searchParams.tahun)
      : currentYear;

  const month =
    typeof searchParams.bulan === "string" && /^\d{4}-\d{2}$/.test(searchParams.bulan)
      ? searchParams.bulan
      : toMonthInputValue();

  const { start: curStart, end: curEnd } = jakartaMonthRange();
  const { start: mStart, end: mEnd } = monthKeyToRange(month);

  const [health, cashflow, distribution, monthSummary] = await Promise.all([
    getFinancialHealth(supabase),
    getCashflow(supabase, year),
    getExpenseDistribution(supabase, `${month}-01`),
    month === toMonthInputValue()
      ? getMonthSummary(supabase, curStart, curEnd)
      : getMonthSummary(supabase, mStart, mEnd),
  ]);

  const income = Number(health?.monthly_income ?? 0);
  const emMin = Number(health?.emergency_min ?? 0);
  const emSaved = Number(health?.emergency_saved ?? 0);
  const svTarget = Number(health?.savings_target ?? 0);
  const svSaved = Number(health?.savings_saved ?? 0);

  const emPct = emMin > 0 ? percentOf(emSaved, emMin) : 0;
  const svPct = svTarget > 0 ? percentOf(svSaved, svTarget) : 0;
  const ratio =
    monthSummary.income > 0
      ? Math.min(1, Math.max(0, 1 - monthSummary.expense / monthSummary.income))
      : 0;

  const emPoints = Math.round(50 * Math.min(1, emMin > 0 ? emSaved / emMin : 0));
  const svPoints = Math.round(30 * Math.min(1, svTarget > 0 ? svSaved / svTarget : 0));
  const ratioPoints = Math.round(20 * ratio);

  const score = health?.score ?? 0;
  const scoreInfo = scoreLabel(score);
  const stageIndex = STAGES.findIndex((s) => s.key === health?.stage);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analisis</h1>
        <p className="text-sm text-muted-foreground">
          Financial health score, arus kas tahunan, dan distribusi pengeluaran (FR-8).
        </p>
      </div>

      {/* FR-8.6 — Health score + komponen skor */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <LineChart className="h-4 w-4" /> Financial Health Score
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div
                className={cn(
                  "flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-full border-4",
                  scoreInfo.variant === "success" && "border-success text-success",
                  scoreInfo.variant === "warning" && "border-warning text-warning",
                  scoreInfo.variant === "danger" && "border-danger text-danger"
                )}
              >
                <span className="text-3xl font-bold leading-none tabular-nums">{score}</span>
                <span className="text-[10px] text-muted-foreground">/ 100</span>
              </div>
              <div>
                <Badge variant={scoreInfo.variant}>{scoreInfo.label}</Badge>
                <p className="mt-2 text-xs text-muted-foreground">
                  Skor dihitung dari progres dana darurat (50), tabungan (30), dan rasio sisa
                  uang bulan ini (20).
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span>Dana darurat · {emPoints}/50</span>
                  <span className="tabular-nums">{formatRupiah(emSaved)} / {formatRupiah(emMin)}</span>
                </div>
                <Progress value={emPct} className="h-2" aria-label={`Dana darurat ${emPct}%`} />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span>Tabungan · {svPoints}/30</span>
                  <span className="tabular-nums">{formatRupiah(svSaved)} / {formatRupiah(svTarget)}</span>
                </div>
                <Progress value={svPct} className="h-2" aria-label={`Tabungan ${svPct}%`} />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span>Rasio sisa bulan ini · {ratioPoints}/20</span>
                  <span className="tabular-nums">{Math.round(ratio * 100)}%</span>
                </div>
                <Progress
                  value={ratio * 100}
                  className="h-2"
                  aria-label={`Rasio sisa ${Math.round(ratio * 100)}%`}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* FR-8.5 — Stepper tahap pengguna */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CircleDollarSign className="h-4 w-4" /> Tahap Keuanganmu
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-2">
              {STAGES.map((stage, i) => {
                const active = i <= stageIndex;
                const current = i === stageIndex;
                const Icon = stage.icon;
                return (
                  <li key={stage.key} className="flex flex-1 items-center gap-3">
                    <span
                      className={cn(
                        "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2",
                        active ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/30 text-muted-foreground",
                        current && "ring-4 ring-primary/20"
                      )}
                    >
                      {active ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                    </span>
                    <div className="min-w-0">
                      <p className={cn("text-sm font-semibold", !active && "text-muted-foreground")}>
                        {stage.label}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {i === 0
                          ? `Kumpulkan ${formatRupiah(Math.round(emMin))}–${formatRupiah(
                              Math.round(Number(health?.emergency_max ?? 0))
                            )}`
                          : i === 1
                            ? `Target ${formatRupiah(Math.round(svTarget))}`
                            : "Setelah dana darurat & tabungan terpenuhi"}
                      </p>
                    </div>
                    {i < STAGES.length - 1 && (
                      <span
                        className={cn(
                          "hidden h-0.5 flex-1 sm:block",
                          i < stageIndex ? "bg-primary" : "bg-muted"
                        )}
                        aria-hidden
                      />
                    )}
                  </li>
                );
              })}
            </ol>
            <p className="mt-4 rounded-md bg-muted/60 p-3 text-xs text-muted-foreground">
              Investasi baru dianjurkan setelah dana darurat dan tabungan terpenuhi (FR-8.4).
            </p>
          </CardContent>
        </Card>
      </div>

      {/* FR-8.7 — Bar chart arus kas */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Arus Kas {year}</CardTitle>
          <YearPicker value={year} />
        </CardHeader>
        <CardContent>
          <CashflowChart data={cashflow} year={year} />
        </CardContent>
      </Card>

      {/* FR-8.8 — Pie chart distribusi pengeluaran */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Distribusi Pengeluaran</CardTitle>
          <MonthPicker value={month} basePath="/analisis" />
        </CardHeader>
        <CardContent>
          <p className="mb-3 text-sm text-muted-foreground">Periode: {formatMonthLabel(month)}</p>
          <ExpensePieChart data={distribution} />
        </CardContent>
      </Card>
    </div>
  );
}

import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import {
  getFinancialHealth,
  getRecentContributions,
  getSavingsProgress,
  getSources,
  requireUser,
} from "@/lib/data";
import { formatRupiah } from "@/lib/format";
import { TabunganManager, type ContributionRow } from "@/components/TabunganManager";
import type { GoalRow } from "@/components/GoalCards";

export const metadata: Metadata = { title: "Tabungan" };

export default async function TabunganPage() {
  const supabase = createClient();
  await requireUser(supabase);

  const [{ goals, savedByGoal }, health, sources, contributions] = await Promise.all([
    getSavingsProgress(supabase),
    getFinancialHealth(supabase),
    getSources(supabase),
    getRecentContributions(supabase, 15),
  ]);

  const hasIncome = (health?.monthly_income ?? 0) > 0;

  // FR-7.3: nominal target sistem mengikuti pemasukan (hasil get_financial_health)
  const rows: GoalRow[] = goals.map((goal) => {
    const saved = savedByGoal[goal.id] ?? 0;
    const isSystem = goal.type === "dana_darurat" || goal.type === "tabungan";
    let target = Number(goal.target_amount);
    if (isSystem && health) {
      const computed =
        goal.type === "dana_darurat" ? Number(health.emergency_target) : Number(health.savings_target);
      if (computed > 0) target = Math.round(computed);
    }
    return { goal, saved, target, isSystem };
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Tabungan</h1>
        <p className="text-sm text-muted-foreground">
          Target dana darurat, tabungan, dan setoranmu (FR-7).
        </p>
      </div>

      {!hasIncome && (
        <div className="rounded-lg border border-info/40 bg-info/5 p-4 text-sm">
          <p className="font-medium">Target otomatis belum terhitung</p>
          <p className="mt-1 text-muted-foreground">
            Catat pemasukanmu dulu — dana darurat (3–6× pemasukan) dan tabungan (24× pemasukan)
            akan dihitung otomatis.
          </p>
        </div>
      )}

      {health && hasIncome && (
        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
          <span className="rounded-md bg-muted px-3 py-1.5">
            Pemasukan bulanan:{" "}
            <strong className="text-foreground tabular-nums">
              {formatRupiah(Math.round(Number(health.monthly_income)))}
            </strong>
          </span>
          <span className="rounded-md bg-muted px-3 py-1.5">
            Pengali dana darurat:{" "}
            <strong className="text-foreground">
              {Math.round(Number(health.emergency_target) / Math.max(1, Number(health.monthly_income)))}×
            </strong>
          </span>
        </div>
      )}

      <TabunganManager rows={rows} sources={sources} contributions={contributions as ContributionRow[]} />
    </div>
  );
}

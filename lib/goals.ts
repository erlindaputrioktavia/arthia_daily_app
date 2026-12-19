import type { createClient } from "@/lib/supabase/server";
import type { FinancialHealth } from "@/lib/types";

type ServerClient = ReturnType<typeof createClient>;

/**
 * FR-7.3 / FR-8.2 / FR-8.3 — sinkronkan nominal target sistem dari pemasukan:
 * dana darurat = pengali profil × pemasukan bulanan,
 * tabungan     = 24 × pemasukan bulanan.
 * Dipanggil setelah pemasukan berubah atau pengali dana darurat diubah.
 */
export async function syncSystemGoalTargets(
  supabase: ServerClient,
  userId: string
): Promise<void> {
  const { data } = await supabase.rpc("get_financial_health");
  const row = (Array.isArray(data) ? data[0] : data) as FinancialHealth | null;
  if (!row) return;

  const emergencyTarget = Math.max(1, Math.round(Number(row.emergency_target) || 0));
  const savingsTarget = Math.max(1, Math.round(Number(row.savings_target) || 0));

  await supabase
    .from("savings_goals")
    .update({ target_amount: emergencyTarget })
    .eq("user_id", userId)
    .eq("type", "dana_darurat");

  await supabase
    .from("savings_goals")
    .update({ target_amount: savingsTarget })
    .eq("user_id", userId)
    .eq("type", "tabungan");
}

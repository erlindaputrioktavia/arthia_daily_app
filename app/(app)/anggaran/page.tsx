import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getBudgetsWithSpent, getCategories, requireUser } from "@/lib/data";
import { monthKeyToRange, toMonthInputValue } from "@/lib/time";
import { BudgetListView } from "@/components/BudgetListView";
import { NotificationHistory, type NotificationRow } from "@/components/NotificationHistory";
import { MonthPicker } from "@/components/MonthPicker";

export const metadata: Metadata = { title: "Anggaran" };

export default async function AnggaranPage({
  searchParams,
}: {
  searchParams: { bulan?: string };
}) {
  const supabase = createClient();
  await requireUser(supabase);

  const month =
    typeof searchParams.bulan === "string" && /^\d{4}-\d{2}$/.test(searchParams.bulan)
      ? searchParams.bulan
      : toMonthInputValue();

  const { start, end } = monthKeyToRange(month);
  const monthDate = `${month}-01`;

  const [rows, categories, { data: notifications }] = await Promise.all([
    getBudgetsWithSpent(supabase, monthDate, start, end),
    getCategories(supabase, "expense"),
    supabase
      .from("notifications")
      .select("*, budget:budgets(month, amount_limit, category:categories(name))")
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  type NotifWithBudget = {
    budget?: { month?: string; amount_limit?: number; category?: { name?: string } } | null;
  };
  const items: NotificationRow[] = ((notifications ?? []) as (NotificationRow & NotifWithBudget)[]).map(
    (n) => ({
      ...n,
      budget_month: n.budget?.month ?? null,
      budget_category: n.budget?.category?.name ?? null,
    })
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Anggaran</h1>
        <p className="text-sm text-muted-foreground">
          Smart Spending Alert: notifikasi otomatis saat pengeluaran mencapai 50%, 80%, 100%,
          dan melewati 100% anggaran (FR-6).
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground">
        <span aria-hidden>📅</span> Periode anggaran:
        <MonthPicker value={month} basePath="/anggaran" />
      </div>

      <BudgetListView rows={rows} month={month} categories={categories} />

      <NotificationHistory items={items} />
    </div>
  );
}

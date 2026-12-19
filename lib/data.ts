import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { monthKeyToRange, toMonthInputValue } from "@/lib/time";
import type {
  AppNotification,
  FinancialHealth,
  MonthlyCashflow,
  ExpenseDistribution,
  SourceBalance,
  TransactionWithRefs,
  Budget,
  Category,
  SavingsGoal,
  SavingsContribution,
  Source,
} from "@/lib/types";

type ServerClient = ReturnType<typeof createClient>;

/** Total saldo semua sumber aktif (FR-9) */
export async function getTotalBalance(supabase: ServerClient): Promise<number> {
  const { data } = await supabase
    .from("v_source_balances")
    .select("balance")
    .eq("is_active", true);
  return (data ?? []).reduce((sum, r) => sum + Number((r as { balance: number }).balance), 0);
}

/** Pemasukan & pengeluaran bulan berjalan menurut zona Asia/Jakarta (FR-9) */
export async function getMonthSummary(
  supabase: ServerClient,
  start: Date,
  end: Date
): Promise<{ income: number; expense: number }> {
  const { data } = await supabase
    .from("transactions")
    .select("type, amount")
    .gte("transaction_at", start.toISOString())
    .lt("transaction_at", end.toISOString());

  let income = 0;
  let expense = 0;
  for (const row of (data ?? []) as { type: string; amount: number }[]) {
    if (row.type === "income") income += Number(row.amount);
    else expense += Number(row.amount);
  }
  return { income, expense };
}

/** 10 transaksi terakhir (pemasukan + pengeluaran gabungan, FR-9) */
export async function getLatestTransactions(
  supabase: ServerClient,
  limit = 10
): Promise<TransactionWithRefs[]> {
  const { data } = await supabase
    .from("transactions")
    .select("*, category:categories(id, name, type), source:sources(id, name)")
    .order("transaction_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as unknown as TransactionWithRefs[];
}

export async function getUnreadNotificationCount(supabase: ServerClient): Promise<number> {
  const { count } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("is_read", false);
  return count ?? 0;
}

export async function getLatestNotification(
  supabase: ServerClient
): Promise<AppNotification | null> {
  const { data } = await supabase
    .from("notifications")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data as AppNotification | null;
}

export async function getCategories(supabase: ServerClient, type?: "income" | "expense") {
  let query = supabase.from("categories").select("*").order("sort_order");
  if (type) query = query.eq("type", type);
  const { data } = await query;
  return (data ?? []) as Category[];
}

export async function getSources(supabase: ServerClient, activeOnly = false) {
  let query = supabase.from("sources").select("*").order("created_at");
  if (activeOnly) query = query.eq("is_active", true);
  const { data } = await query;
  return (data ?? []) as Source[];
}

export async function getSourceBalances(supabase: ServerClient): Promise<SourceBalance[]> {
  const { data } = await supabase.from("v_source_balances").select("*");
  return ((data ?? []) as SourceBalance[]).sort((a, b) => a.name.localeCompare(b.name, "id"));
}

/** Progres tabungan: total setoran per target (FR-7.2) */
export async function getSavingsProgress(
  supabase: ServerClient
): Promise<{ goals: SavingsGoal[]; savedByGoal: Record<string, number> }> {
  const [{ data: goals }, { data: contribs }] = await Promise.all([
    supabase.from("savings_goals").select("*").order("created_at"),
    supabase.from("savings_contributions").select("goal_id, amount"),
  ]);

  const savedByGoal: Record<string, number> = {};
  for (const c of (contribs ?? []) as { goal_id: string; amount: number }[]) {
    savedByGoal[c.goal_id] = (savedByGoal[c.goal_id] ?? 0) + Number(c.amount);
  }
  return { goals: (goals ?? []) as SavingsGoal[], savedByGoal };
}

export async function getBudgetsWithSpent(
  supabase: ServerClient,
  monthDate: string,
  jakartaStart: Date,
  jakartaEnd: Date
): Promise<{ budget: Budget; category: Category | null; spent: number }[]> {
  const [{ data: budgets }, { data: cats }, { data: txs }] = await Promise.all([
    supabase.from("budgets").select("*").eq("month", monthDate).order("created_at"),
    supabase.from("categories").select("*"),
    supabase
      .from("transactions")
      .select("amount, category_id")
      .eq("type", "expense")
      .gte("transaction_at", jakartaStart.toISOString())
      .lt("transaction_at", jakartaEnd.toISOString()),
  ]);

  const catMap = new Map((cats ?? []).map((c) => [c.id, c as Category]));
  const rows = (budgets ?? []) as Budget[];

  return rows.map((budget) => {
    const spent = (txs ?? [])
      .filter((t) => (budget.category_id ? t.category_id === budget.category_id : true))
      .reduce((sum, t) => sum + Number(t.amount), 0);
    return {
      budget,
      category: budget.category_id ? (catMap.get(budget.category_id) ?? null) : null,
      spent,
    };
  });
}

export async function getFinancialHealth(supabase: ServerClient): Promise<FinancialHealth | null> {
  const { data } = await supabase.rpc("get_financial_health");
  const row = Array.isArray(data) ? data[0] : data;
  return (row as FinancialHealth) ?? null;
}

export async function getCashflow(
  supabase: ServerClient,
  year: number
): Promise<MonthlyCashflow[]> {
  const { data } = await supabase.rpc("get_monthly_cashflow", { p_year: year });
  return (data ?? []) as MonthlyCashflow[];
}

export async function getExpenseDistribution(
  supabase: ServerClient,
  monthDate: string
): Promise<ExpenseDistribution[]> {
  const { data } = await supabase.rpc("get_expense_distribution", { p_month: monthDate });
  return (data ?? []) as ExpenseDistribution[];
}

export async function getRecentContributions(
  supabase: ServerClient,
  limit = 15
): Promise<(SavingsContribution & { goal: SavingsGoal | null; source: Source | null })[]> {
  const { data } = await supabase
    .from("savings_contributions")
    .select("*, goal:savings_goals(*), source:sources(*)")
    .order("contributed_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as never;
}

/** Transaksi terfilter untuk halaman /pemasukan & /pengeluaran (FR-3.3) */
export async function getFilteredTransactions(
  supabase: ServerClient,
  opts: {
    type: "income" | "expense";
    month: string; // 'YYYY-MM'
    categoryId?: string;
    sourceId?: string;
    limit?: number;
  }
): Promise<TransactionWithRefs[]> {
  const { start, end } = monthKeyToRange(opts.month);
  let query = supabase
    .from("transactions")
    .select("*, category:categories(id, name, type), source:sources(id, name)")
    .eq("type", opts.type)
    .gte("transaction_at", start.toISOString())
    .lt("transaction_at", end.toISOString())
    .order("transaction_at", { ascending: false })
    .limit(opts.limit ?? 200);

  if (opts.categoryId) query = query.eq("category_id", opts.categoryId);
  if (opts.sourceId) query = query.eq("source_id", opts.sourceId);

  const { data } = await query;
  return (data ?? []) as unknown as TransactionWithRefs[];
}

/** Wajib login — dipakai halaman server di luar layout */
export async function requireUser(supabase: ServerClient) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return user;
}

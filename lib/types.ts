/** Tipe tabel & fungsi database (sesuai supabase/migrations/0001_init.sql). */

export type TxType = "income" | "expense";
export type SourceType = "dompet" | "rekening" | "e-wallet" | "lainnya";
export type GoalType = "dana_darurat" | "tabungan" | "lainnya";
export type AlertLevel = "info" | "warning" | "danger";

export interface Profile {
  id: string;
  full_name: string | null;
  emergency_months: number;
  created_at: string;
}

export interface Source {
  id: string;
  user_id: string;
  name: string;
  type: SourceType;
  initial_balance: number;
  is_active: boolean;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  type: TxType;
  sort_order: number;
}

export interface Transaction {
  id: string;
  user_id: string;
  source_id: string;
  category_id: string;
  type: TxType;
  amount: number;
  note: string | null;
  transaction_at: string;
  created_at: string;
}

export interface Budget {
  id: string;
  user_id: string;
  category_id: string | null;
  month: string; // date 'YYYY-MM-01'
  amount_limit: number;
  created_at: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  budget_id: string;
  threshold: number;
  level: AlertLevel;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface SavingsGoal {
  id: string;
  user_id: string;
  name: string;
  type: GoalType;
  target_amount: number;
  deadline: string | null;
  created_at: string;
}

export interface SavingsContribution {
  id: string;
  user_id: string;
  goal_id: string;
  source_id: string;
  amount: number; // negatif = penarikan
  note: string | null;
  contributed_at: string;
  created_at: string;
}

/** Hasil embed relasi many-to-one */
export type TransactionWithRefs = Transaction & {
  category: Pick<Category, "id" | "name" | "type"> | null;
  source: Pick<Source, "id" | "name"> | null;
};

/** Baris view v_source_balances */
export interface SourceBalance {
  id: string;
  user_id: string;
  name: string;
  type: SourceType;
  is_active: boolean;
  balance: number;
}

/** Hasil rpc get_monthly_cashflow */
export interface MonthlyCashflow {
  month: number;
  income: number;
  expense: number;
}

/** Hasil rpc get_expense_distribution */
export interface ExpenseDistribution {
  category: string;
  total: number;
  percentage: number;
}

/** Hasil rpc get_financial_health */
export interface FinancialHealth {
  monthly_income: number;
  emergency_min: number;
  emergency_max: number;
  emergency_target: number;
  emergency_saved: number;
  savings_target: number;
  savings_saved: number;
  stage: "dana_darurat" | "tabungan" | "investasi";
  score: number;
}

/** Bentuk umum hasil server action */
export type ActionResult =
  | { ok: true; message?: string }
  | { ok: false; error?: string; warning?: string; code?: string };

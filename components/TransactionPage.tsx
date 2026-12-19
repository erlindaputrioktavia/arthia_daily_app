import { createClient } from "@/lib/supabase/server";
import {
  getCategories,
  getFilteredTransactions,
  getSources,
  requireUser,
} from "@/lib/data";
import { toMonthInputValue } from "@/lib/time";
import { formatMonthLabel } from "@/lib/format";
import { TransactionListView } from "@/components/TransactionListView";
import { ShoppingBagIllustration, WalletIllustration } from "@/components/brand/FinanceIllustrations";

interface SearchParams {
  bulan?: string;
  kategori?: string;
  sumber?: string;
}

/**
 * Halaman daftar transaksi (dipakai bersama oleh /pemasukan & /pengeluaran).
 * Filter server: bulan (WIB), kategori, dan sumber dana dari Supabase.
 */
export async function TransactionPage({
  type,
  title,
  description,
  searchParams,
}: {
  type: "income" | "expense";
  title: string;
  description: string;
  searchParams: SearchParams;
}) {
  const supabase = createClient();
  await requireUser(supabase);

  const month =
    typeof searchParams.bulan === "string" && /^\d{4}-\d{2}$/.test(searchParams.bulan)
      ? searchParams.bulan
      : toMonthInputValue();

  const categoryId = typeof searchParams.kategori === "string" ? searchParams.kategori : "";
  const sourceId = typeof searchParams.sumber === "string" ? searchParams.sumber : "";

  const [transactions, sources, categories] = await Promise.all([
    getFilteredTransactions(supabase, { type, month, categoryId, sourceId }),
    getSources(supabase),
    getCategories(supabase),
  ]);

  const income = type === "income";

  return (
    <div className="space-y-6">
      {/* Header halaman */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
            {title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        <div className="hidden items-center gap-3 sm:flex">
          <span className="inline-flex items-center rounded-full border border-border/80 bg-card/85 px-3.5 py-1.5 text-xs font-semibold text-foreground/80 shadow-sm">
            Periode · {formatMonthLabel(month)}
          </span>
          <div className="pointer-events-none -my-3 w-20 opacity-95">
            {income ? <WalletIllustration /> : <ShoppingBagIllustration />}
          </div>
        </div>
      </div>

      <TransactionListView
        type={type}
        transactions={transactions}
        sources={sources}
        categories={categories}
        filters={{ month, category_id: categoryId, source_id: sourceId }}
      />
    </div>
  );
}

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

interface SearchParams {
  bulan?: string;
  kategori?: string;
  sumber?: string;
}

/**
 * Halaman daftar transaksi (dipakai /pemasukan & /pengeluaran).
 * Filter: bulan (WIB), kategori, sumber — FR-3.3.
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

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      <p className="text-sm font-medium text-muted-foreground">
        Periode: {formatMonthLabel(month)}
      </p>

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

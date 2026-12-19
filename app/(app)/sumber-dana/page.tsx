import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getSourceBalances, getTotalBalance, requireUser } from "@/lib/data";
import { SourceListView } from "@/components/SourceListView";
import { WalletIllustration } from "@/components/brand/FinanceIllustrations";
import type { Source, SourceBalance } from "@/lib/types";

export const metadata: Metadata = { title: "Sumber Dana" };

export default async function SumberDanaPage() {
  const supabase = createClient();
  await requireUser(supabase);

  const [{ data: sources }, balances, totalActive, { data: txRefs }, { data: contribRefs }] =
    await Promise.all([
      supabase.from("sources").select("*").order("created_at"),
      getSourceBalances(supabase),
      getTotalBalance(supabase),
      supabase.from("transactions").select("source_id"),
      supabase.from("savings_contributions").select("source_id"),
    ]);

  const balanceMap = new Map<string, number>(
    balances.map((b: SourceBalance) => [b.id, Number(b.balance)])
  );

  // Hitung pemakaian aktual tiap sumber dana agar info kartu & konfirmasi hapus lebih jelas
  const txCountMap = new Map<string, number>();
  for (const row of (txRefs ?? []) as { source_id: string }[]) {
    txCountMap.set(row.source_id, (txCountMap.get(row.source_id) ?? 0) + 1);
  }
  const contribCountMap = new Map<string, number>();
  for (const row of (contribRefs ?? []) as { source_id: string }[]) {
    contribCountMap.set(row.source_id, (contribCountMap.get(row.source_id) ?? 0) + 1);
  }

  const rows = ((sources ?? []) as Source[]).map((source) => ({
    source,
    balance: balanceMap.get(source.id) ?? Number(source.initial_balance),
    txCount: txCountMap.get(source.id) ?? 0,
    contribCount: contribCountMap.get(source.id) ?? 0,
  }));

  return (
    <div className="space-y-6">
      {/* Header halaman */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
            Sumber Dana
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Kelola dompet, rekening bank, e-wallet, dan tempat penyimpanan uangmu.
          </p>
        </div>
        <div className="pointer-events-none -my-3 hidden w-20 opacity-95 sm:block">
          <WalletIllustration />
        </div>
      </div>

      <SourceListView rows={rows} totalActive={totalActive} />
    </div>
  );
}

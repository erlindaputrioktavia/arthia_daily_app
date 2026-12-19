import type { Metadata } from "next";
import { Wallet } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getSourceBalances, getTotalBalance, requireUser } from "@/lib/data";
import { formatRupiah } from "@/lib/format";
import { SourceListView } from "@/components/SourceListView";
import type { Source, SourceBalance } from "@/lib/types";

export const metadata: Metadata = { title: "Sumber Dana" };

export default async function SumberDanaPage() {
  const supabase = createClient();
  await requireUser(supabase);

  const [{ data: sources }, balances, totalActive] = await Promise.all([
    supabase.from("sources").select("*").order("created_at"),
    getSourceBalances(supabase),
    getTotalBalance(supabase),
  ]);

  const balanceMap = new Map<string, number>(balances.map((b: SourceBalance) => [b.id, Number(b.balance)]));
  const rows = ((sources ?? []) as Source[]).map((source) => ({
    source,
    balance: balanceMap.get(source.id) ?? Number(source.initial_balance),
  }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Sumber Dana</h1>
          <p className="text-sm text-muted-foreground">
            Kelola dompet, rekening, dan e-walletmu (FR-2).
          </p>
        </div>
        <div className="rounded-lg border bg-card px-4 py-2.5">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Wallet className="h-3.5 w-3.5" /> Total saldo aktif
          </p>
          <p className="text-lg font-bold tabular-nums">{formatRupiah(totalActive)}</p>
        </div>
      </div>

      <SourceListView rows={rows} />
    </div>
  );
}

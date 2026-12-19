import type { Metadata } from "next";
import { TransactionPage } from "@/components/TransactionPage";

export const metadata: Metadata = { title: "Pengeluaran" };

export default async function PengeluaranPage({
  searchParams,
}: {
  searchParams: { bulan?: string; kategori?: string; sumber?: string };
}) {
  return (
    <TransactionPage
      type="expense"
      title="Pengeluaran"
      description="Pantau setiap pengeluaran harian beserta kategori dan catatannya."
      searchParams={searchParams}
    />
  );
}

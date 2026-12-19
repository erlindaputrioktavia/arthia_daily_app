import type { Metadata } from "next";
import { TransactionPage } from "@/components/TransactionPage";

export const metadata: Metadata = { title: "Pemasukan" };

export default async function PemasukanPage({
  searchParams,
}: {
  searchParams: { bulan?: string; kategori?: string; sumber?: string };
}) {
  return (
    <TransactionPage
      type="income"
      title="Pemasukan"
      description="Catat pemasukan: uang saku dari orangtua dan penghasilan tambahan."
      searchParams={searchParams}
    />
  );
}

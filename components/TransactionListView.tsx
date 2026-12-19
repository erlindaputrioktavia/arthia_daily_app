"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteTransaction } from "@/lib/actions/transactions";
import { formatDate, formatDateTime, formatRupiah } from "@/lib/format";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { TransactionForm } from "@/components/TransactionForm";
import { cn } from "@/lib/utils";
import type { Category, Source, TransactionWithRefs } from "@/lib/types";

const ALL = "__all__";

export interface TransactionFilters {
  month: string; // 'YYYY-MM'
  category_id: string; // '' = semua
  source_id: string; // '' = semua
}

interface TransactionListViewProps {
  type: "income" | "expense";
  transactions: TransactionWithRefs[];
  sources: Source[];
  categories: Category[];
  filters: TransactionFilters;
}

export function TransactionListView({
  type,
  transactions,
  sources,
  categories,
  filters,
}: TransactionListViewProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<TransactionWithRefs | null>(null);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<TransactionWithRefs | null>(null);

  const basePath = type === "income" ? "/pemasukan" : "/pengeluaran";
  const income = type === "income";

  const applyFilters = (next: Partial<TransactionFilters>) => {
    const merged = { ...filters, ...next };
    const params = new URLSearchParams();
    if (merged.month) params.set("bulan", merged.month);
    if (merged.category_id) params.set("kategori", merged.category_id);
    if (merged.source_id) params.set("sumber", merged.source_id);
    const qs = params.toString();
    router.replace(qs ? `${basePath}?${qs}` : basePath);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    const id = deleting.id;
    startTransition(async () => {
      const res = await deleteTransaction(id);
      if (res.ok) toast.success(res.message);
      else toast.error(res.error || "Gagal menghapus transaksi.");
      setDeleting(null);
    });
  };

  const filteredCategories = categories.filter((c) => c.type === type);

  return (
    <div className="space-y-4">
      {/* Aksi utama */}
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => setAdding(true)}>
          <Plus className="h-4 w-4" />
          Tambah {income ? "Pemasukan" : "Pengeluaran"}
        </Button>
      </div>

      {/* Filter (FR-3.3): bulan, kategori, sumber */}
      <div className="grid grid-cols-1 gap-3 rounded-lg border bg-card p-3 sm:grid-cols-3">
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground" htmlFor="filter-bulan">
            Bulan
          </label>
          <Input
            id="filter-bulan"
            type="month"
            value={filters.month}
            onChange={(e) => applyFilters({ month: e.target.value })}
          />
        </div>
        <div className="space-y-1">
          <span className="text-xs font-medium text-muted-foreground">Kategori</span>
          <Select
            value={filters.category_id || ALL}
            onValueChange={(v) => applyFilters({ category_id: v === ALL ? "" : v })}
          >
            <SelectTrigger aria-label="Filter kategori">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Semua kategori</SelectItem>
              {filteredCategories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <span className="text-xs font-medium text-muted-foreground">Sumber Dana</span>
          <Select
            value={filters.source_id || ALL}
            onValueChange={(v) => applyFilters({ source_id: v === ALL ? "" : v })}
          >
            <SelectTrigger aria-label="Filter sumber dana">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Semua sumber</SelectItem>
              {sources.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {transactions.length === 0 && (
        <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
          <p className="font-medium">Belum ada transaksi</p>
          <p className="mt-1 text-sm">
            Ketuk tombol “Tambah {income ? "Pemasukan" : "Pengeluaran"}” untuk mulai mencatat.
          </p>
        </div>
      )}

      {/* Tabel desktop */}
      {transactions.length > 0 && (
        <div className="hidden rounded-lg border bg-card sm:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tanggal & Jam</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Sumber</TableHead>
                <TableHead>Catatan</TableHead>
                <TableHead className="text-right">Nominal</TableHead>
                <TableHead className="w-24 text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="whitespace-nowrap tabular-nums">
                    {formatDateTime(t.transaction_at)}
                  </TableCell>
                  <TableCell>{t.category?.name ?? "—"}</TableCell>
                  <TableCell>{t.source?.name ?? "—"}</TableCell>
                  <TableCell className="max-w-40 truncate text-muted-foreground">
                    {t.note || "—"}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "whitespace-nowrap text-right font-medium tabular-nums",
                      income ? "text-success" : "text-danger"
                    )}
                  >
                    {income ? "+" : "−"}
                    {formatRupiah(Number(t.amount))}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Ubah transaksi"
                        onClick={() => setEditing(t)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Hapus transaksi"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDeleting(t)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Kartu mobile */}
      {transactions.length > 0 && (
        <div className="space-y-2 sm:hidden">
          {transactions.map((t) => (
            <div key={t.id} className="rounded-lg border bg-card p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{t.category?.name ?? "—"}</p>
                  <p className="text-xs text-muted-foreground">
                    {t.source?.name ?? "—"} · {formatDateTime(t.transaction_at)}
                  </p>
                  {t.note && (
                    <p className="mt-1 truncate text-xs text-muted-foreground">{t.note}</p>
                  )}
                </div>
                <p
                  className={cn(
                    "shrink-0 text-sm font-semibold tabular-nums",
                    income ? "text-success" : "text-danger"
                  )}
                >
                  {income ? "+" : "−"}
                  {formatRupiah(Number(t.amount))}
                </p>
              </div>
              <div className="mt-2 flex justify-end gap-1 border-t pt-1">
                <Button variant="ghost" size="sm" onClick={() => setEditing(t)}>
                  <Pencil className="h-4 w-4" /> Ubah
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={() => setDeleting(t)}
                >
                  <Trash2 className="h-4 w-4" /> Hapus
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Menampilkan {transactions.length} transaksi terakhir pada filter ini.
      </p>

      <TransactionForm
        type={type}
        open={adding}
        onOpenChange={setAdding}
        sources={sources}
        categories={categories}
      />

      <TransactionForm
        type={type}
        open={!!editing}
        onOpenChange={(o) => !o && setEditing(null)}
        sources={sources}
        categories={categories}
        initial={editing}
      />

      <ConfirmDialog
        open={!!deleting}
        title="Hapus Transaksi?"
        description={`${
          deleting ? `${formatDate(deleting.transaction_at)} — ${formatRupiah(Number(deleting.amount))}` : ""
        }\nTransaksi yang dihapus tidak bisa dikembalikan.`}
        confirmLabel="Hapus"
        destructive
        loading={pending}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />

      {pending && (
        <span className="sr-only" aria-live="polite">
          <Loader2 className="h-4 w-4 animate-spin" /> Memproses
        </span>
      )}
    </div>
  );
}

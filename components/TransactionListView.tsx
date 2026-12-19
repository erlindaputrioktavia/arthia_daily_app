"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { deleteTransaction } from "@/lib/actions/transactions";
import { formatDate, formatDateTime, formatMonthLabel, formatRupiah } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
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
import { BarsIllustration, CoinsIllustration } from "@/components/brand/FinanceIllustrations";
import { getCategoryVisual } from "@/components/dashboard/categoryIcons";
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
  const [query, setQuery] = useState("");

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

  const resetFilters = () => {
    setQuery("");
    router.replace(basePath);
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

  // Pencarian cepat di sisi klien (catatan, kategori, sumber dana) tanpa mengubah query DB
  const visibleTransactions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return transactions;
    return transactions.filter((t) => {
      const note = (t.note ?? "").toLowerCase();
      const cat = (t.category?.name ?? "").toLowerCase();
      const src = (t.source?.name ?? "").toLowerCase();
      return note.includes(q) || cat.includes(q) || src.includes(q);
    });
  }, [transactions, query]);

  const totalAmount = useMemo(
    () => visibleTransactions.reduce((sum, t) => sum + Number(t.amount), 0),
    [visibleTransactions]
  );

  const hasActiveFilter = Boolean(filters.category_id || filters.source_id || query.trim());

  return (
    <div className="space-y-5">
      {/* Hero Ringkasan Total Pastel sesuai referensi */}
      <div
        className={cn(
          "relative overflow-hidden rounded-3xl p-5 shadow-soft sm:p-6",
          income
            ? "bg-gradient-to-br from-[hsl(var(--surface-mint))] via-[hsl(var(--surface-blue))]/65 to-[hsl(var(--surface-lavender))]/45 dark:from-success/20 dark:via-secondary/50 dark:to-card"
            : "bg-gradient-to-br from-[hsl(var(--surface-pink))] via-[hsl(var(--surface-lavender))]/60 to-[hsl(var(--surface-blue))]/40 dark:from-danger/20 dark:via-secondary/50 dark:to-card"
        )}
      >
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full bg-white/85 shadow-sm dark:bg-card",
                  income ? "text-success" : "text-danger"
                )}
              >
                {income ? (
                  <ArrowDownLeft className="h-4 w-4" />
                ) : (
                  <ArrowUpRight className="h-4 w-4" />
                )}
              </span>
              <p className="text-xs font-semibold text-pastel-ink/75 dark:text-foreground/80">
                Total {income ? "Pemasukan" : "Pengeluaran"} · {formatMonthLabel(filters.month)}
              </p>
            </div>

            <p className="text-2xl font-bold tracking-tight tabular-nums text-pastel-ink sm:text-3xl dark:text-foreground">
              {formatRupiah(totalAmount)}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <Badge variant={income ? "success" : "danger"} className="bg-white/80 dark:bg-card/80">
                {visibleTransactions.length} transaksi
              </Badge>
              {hasActiveFilter && (
                <span className="text-[11px] font-medium text-pastel-ink/65 dark:text-muted-foreground">
                  Sesuai filter aktif
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Button
              onClick={() => setAdding(true)}
              size="lg"
              className="rounded-2xl shadow-soft"
            >
              <Plus className="h-4 w-4" />
              Tambah {income ? "Pemasukan" : "Pengeluaran"}
            </Button>
            <div className="pointer-events-none hidden w-24 md:block">
              {income ? <BarsIllustration /> : <CoinsIllustration />}
            </div>
          </div>
        </div>
      </div>

      {/* Bar Filter & Pencarian */}
      <Card className="border-border/70">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground" htmlFor="filter-cari">
                Cari
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <Input
                  id="filter-cari"
                  type="search"
                  placeholder="Catatan, kategori, sumber…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground" htmlFor="filter-bulan">
                Bulan
              </label>
              <Input
                id="filter-bulan"
                type="month"
                value={filters.month}
                onChange={(e) => applyFilters({ month: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-muted-foreground">Kategori</span>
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

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground">Sumber Dana</span>
                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                  >
                    <RotateCcw className="h-3 w-3" /> Reset
                  </button>
                )}
              </div>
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
        </CardContent>
      </Card>

      {/* Empty State */}
      {visibleTransactions.length === 0 && (
        <Card className="border-dashed border-border">
          <CardContent className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <CoinsIllustration className="mb-3 w-28" />
            <p className="text-base font-semibold text-foreground">
              {transactions.length === 0
                ? `Belum ada ${income ? "pemasukan" : "pengeluaran"}`
                : "Tidak ada transaksi yang cocok"}
            </p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {transactions.length === 0
                ? `Ketuk tombol “Tambah ${income ? "Pemasukan" : "Pengeluaran"}” untuk mulai mencatat transaksimu.`
                : "Coba ubah kata kunci pencarian atau reset filter yang sedang aktif."}
            </p>
            {transactions.length === 0 ? (
              <Button className="mt-4 rounded-2xl" onClick={() => setAdding(true)}>
                <Plus className="h-4 w-4" />
                Tambah {income ? "Pemasukan" : "Pengeluaran"}
              </Button>
            ) : (
              <Button variant="outline" className="mt-4 rounded-2xl" onClick={resetFilters}>
                <RotateCcw className="h-4 w-4" /> Reset Filter
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Daftar Desktop (Tabel Rapi) */}
      {visibleTransactions.length > 0 && (
        <Card className="hidden overflow-hidden md:block">
          <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
            <h2 className="text-sm font-bold text-foreground">
              Daftar {income ? "Pemasukan" : "Pengeluaran"}
            </h2>
            <Badge variant={income ? "success" : "danger"}>
              {income ? "Pemasukan" : "Pengeluaran"}
            </Badge>
          </div>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Transaksi</TableHead>
                <TableHead>Tanggal &amp; Jam</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Sumber Dana</TableHead>
                <TableHead className="text-right">Nominal</TableHead>
                <TableHead className="w-24 text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleTransactions.map((t) => {
                const visual = getCategoryVisual(t.category?.name, t.type);
                const CatIcon = visual.icon;
                return (
                  <TableRow key={t.id} className="border-border/50 hover:bg-muted/35">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                            visual.bgClass,
                            visual.textClass
                          )}
                        >
                          <CatIcon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="max-w-52 truncate font-semibold text-foreground">
                            {t.note || t.category?.name || (income ? "Pemasukan" : "Pengeluaran")}
                          </p>
                          {t.note && (
                            <p className="truncate text-xs text-muted-foreground">
                              {t.category?.name ?? "—"}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm tabular-nums text-muted-foreground">
                      {formatDateTime(t.transaction_at)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-medium">
                        {t.category?.name ?? "—"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-foreground/85">
                      {t.source?.name ?? "—"}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "whitespace-nowrap text-right text-sm font-bold tabular-nums",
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
                          className="h-8 w-8 rounded-lg hover:bg-pastel-purple/60 hover:text-primary"
                          onClick={() => setEditing(t)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Hapus transaksi"
                          className="h-8 w-8 rounded-lg text-destructive hover:bg-pastel-pink/70 hover:text-destructive"
                          onClick={() => setDeleting(t)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Daftar Mobile (Kartu Pastel Bersih) */}
      {visibleTransactions.length > 0 && (
        <div className="space-y-2.5 md:hidden">
          {visibleTransactions.map((t) => {
            const visual = getCategoryVisual(t.category?.name, t.type);
            const CatIcon = visual.icon;
            return (
              <Card key={t.id} className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl",
                        visual.bgClass,
                        visual.textClass
                      )}
                    >
                      <CatIcon className="h-[18px] w-[18px]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {t.note || t.category?.name || (income ? "Pemasukan" : "Pengeluaran")}
                        </p>
                        <p
                          className={cn(
                            "shrink-0 text-sm font-bold tabular-nums",
                            income ? "text-success" : "text-danger"
                          )}
                        >
                          {income ? "+" : "−"}
                          {formatRupiah(Number(t.amount))}
                        </p>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formatDateTime(t.transaction_at)} · {t.source?.name ?? "—"}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2 border-t border-border/50 pt-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant={income ? "success" : "danger"} className="text-[10px]">
                            {income ? "Pemasukan" : "Pengeluaran"}
                          </Badge>
                          <Badge variant="outline" className="text-[10px] font-medium">
                            {t.category?.name ?? "—"}
                          </Badge>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 rounded-lg px-2 text-xs"
                            onClick={() => setEditing(t)}
                          >
                            <Pencil className="h-3.5 w-3.5" /> Ubah
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 rounded-lg px-2 text-xs text-destructive hover:bg-pastel-pink/60 hover:text-destructive"
                            onClick={() => setDeleting(t)}
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Hapus
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Menampilkan {visibleTransactions.length} dari {transactions.length} transaksi pada periode{" "}
        {formatMonthLabel(filters.month)}.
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
          deleting
            ? `${formatDate(deleting.transaction_at)} — ${formatRupiah(Number(deleting.amount))}`
            : ""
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

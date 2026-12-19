"use client";

import { useState, useTransition } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteBudget } from "@/lib/actions/budgets";
import { formatRupiah } from "@/lib/format";
import { cn, percentOf } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { BudgetForm } from "@/components/BudgetForm";
import type { Budget, Category } from "@/lib/types";

interface BudgetRow {
  budget: Budget;
  category: Category | null;
  spent: number;
}

function levelOf(pct: number) {
  if (pct > 100) return { label: "Melebihi", variant: "danger" as const, bar: "bg-danger" };
  if (pct >= 100) return { label: "Habis", variant: "danger" as const, bar: "bg-danger" };
  if (pct >= 80) return { label: "Mendekati", variant: "warning" as const, bar: "bg-warning" };
  if (pct >= 50) return { label: "Setengah", variant: "info" as const, bar: "bg-info" };
  return { label: "Aman", variant: "success" as const, bar: "bg-success" };
}

export function BudgetListView({
  rows,
  month,
  categories,
}: {
  rows: BudgetRow[];
  month: string;
  categories: Category[];
}) {
  const [pending, startTransition] = useTransition();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<BudgetRow | null>(null);
  const [deleting, setDeleting] = useState<BudgetRow | null>(null);

  const confirmDelete = () => {
    if (!deleting) return;
    const id = deleting.budget.id;
    startTransition(async () => {
      const res = await deleteBudget(id);
      if (res.ok) toast.success(res.message);
      else toast.error(res.error || "Gagal menghapus anggaran.");
      setDeleting(null);
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <Button onClick={() => setAdding(true)}>
          <Plus className="h-4 w-4" /> Tambah Anggaran
        </Button>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
          Belum ada anggaran untuk bulan ini. Buat anggaran total atau per kategori agar Smart
          Spending Alert aktif.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {rows.map((row) => {
            const pct = percentOf(row.spent, Number(row.budget.amount_limit));
            const level = levelOf(pct);
            return (
              <Card key={row.budget.id}>
                <CardContent className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold leading-tight">
                        {row.category ? row.category.name : "Semua kategori"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Batas {formatRupiah(Number(row.budget.amount_limit))}
                      </p>
                    </div>
                    <Badge variant={level.variant}>{level.label}</Badge>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between text-sm">
                      <span className="font-medium tabular-nums">
                        {formatRupiah(row.spent)}
                      </span>
                      <span className="font-semibold tabular-nums">{pct}%</span>
                    </div>
                    <Progress
                      value={Math.min(100, pct)}
                      className={cn("h-2.5")}
                      indicatorClassName={level.bar}
                      aria-label={`Terpakai ${pct}% dari anggaran`}
                    />
                  </div>

                  <div className="flex justify-end gap-1 border-t pt-2">
                    <Button variant="ghost" size="sm" onClick={() => setEditing(row)}>
                      <Pencil className="h-4 w-4" /> Ubah
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setDeleting(row)}
                    >
                      <Trash2 className="h-4 w-4" /> Hapus
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <BudgetForm open={adding} onOpenChange={setAdding} month={month} categories={categories} />
      <BudgetForm
        open={!!editing}
        onOpenChange={(o) => !o && setEditing(null)}
        month={month}
        categories={categories}
        initial={editing ? { budget: editing.budget } : null}
      />

      <ConfirmDialog
        open={!!deleting}
        title="Hapus Anggaran?"
        description="Anggaran dan riwayat notifikasinya akan dihapus. Kamu bisa membuatnya lagi kapan saja."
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

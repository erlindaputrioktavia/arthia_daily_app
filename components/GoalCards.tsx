"use client";

import { useState, useTransition } from "react";
import { Calendar, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteGoal } from "@/lib/actions/savings";
import { formatDate, formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import type { SavingsGoal } from "@/lib/types";

export interface GoalRow {
  goal: SavingsGoal;
  saved: number;
  /** Tampilan target (sistem mengikuti pemasukan) */
  target: number;
  isSystem: boolean;
}

/** Kartu target tabungan (FR-7) + progres setoran. */
export function GoalCards({
  rows,
  onAdd,
  onEdit,
  onContribute,
}: {
  rows: GoalRow[];
  onAdd: () => void;
  onEdit: (row: GoalRow) => void;
  onContribute: (row: GoalRow) => void;
}) {
  const [pending, startTransition] = useTransition();
  const [deleting, setDeleting] = useState<GoalRow | null>(null);

  const confirmDelete = () => {
    if (!deleting) return;
    const id = deleting.goal.id;
    startTransition(async () => {
      const res = await deleteGoal(id);
      if (res.ok) toast.success(res.message);
      else toast.error(res.error || "Gagal menghapus target.");
      setDeleting(null);
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <Button onClick={onAdd}>
          <Plus className="h-4 w-4" /> Tambah Target
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((row) => {
          const pct = row.target > 0 ? Math.min(100, Math.round((row.saved / row.target) * 100)) : 0;
          const done = row.saved >= row.target;
          return (
            <Card key={row.goal.id}>
              <CardContent className="space-y-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold leading-tight">{row.goal.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {row.goal.type.replace("_", " ")}
                      {row.isSystem ? " · target otomatis" : ""}
                    </p>
                  </div>
                  <Badge variant={done ? "success" : "secondary"}>
                    {done ? "Tercapai" : `${pct}%`}
                  </Badge>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-bold tabular-nums">
                      {formatRupiah(row.saved)}
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      dari {formatRupiah(row.target)}
                    </span>
                  </div>
                  <Progress
                    value={pct}
                    className="h-2.5"
                    indicatorClassName={done ? "bg-success" : "bg-primary"}
                    aria-label={`Progres ${row.goal.name} ${pct}%`}
                  />
                </div>

                {row.goal.deadline && (
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" /> Tenggat {formatDate(row.goal.deadline)}
                  </p>
                )}

                <div className="flex flex-wrap justify-end gap-1 border-t pt-2">
                  <Button variant="outline" size="sm" onClick={() => onContribute(row)}>
                    Setor / Tarik
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => onEdit(row)}>
                    <Pencil className="h-4 w-4" /> Ubah
                  </Button>
                  {!row.isSystem && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setDeleting(row)}
                    >
                      <Trash2 className="h-4 w-4" /> Hapus
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <ConfirmDialog
        open={!!deleting}
        title="Hapus Target Tabungan?"
        description={`Target “${deleting?.goal.name ?? ""}” beserta riwayat setorannya akan dihapus.`}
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

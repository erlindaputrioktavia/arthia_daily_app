"use client";

import { useState, useTransition } from "react";
import { Loader2, Pencil, Plus, Power, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteSource, setSourceActive } from "@/lib/actions/sources";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { SourceForm } from "@/components/SourceForm";
import type { Source, SourceBalance } from "@/lib/types";

const TYPE_LABELS: Record<string, string> = {
  dompet: "Dompet",
  rekening: "Rekening",
  "e-wallet": "E-Wallet",
  lainnya: "Lainnya",
};

type Row = { source: Source; balance: number };

export function SourceListView({ rows }: { rows: Row[] }) {
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<Source | null>(null);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<Source | null>(null);

  const toggleActive = (row: Row) => {
    startTransition(async () => {
      const res = await setSourceActive(row.source.id, !row.source.is_active);
      if (res.ok) toast.success(res.message);
      else toast.error(res.error || "Gagal mengubah status.");
    });
  };

  const confirmDelete = () => {
    if (!deleting) return;
    const id = deleting.id;
    startTransition(async () => {
      const res = await deleteSource(id);
      if (res.ok) toast.success(res.message);
      // pesan "sudah punya transaksi" tetap ditampilkan sebagai peringatan
      else if (res.code === "HAS_TRANSACTIONS") toast.warning(res.error!);
      else toast.error(res.error || "Gagal menghapus sumber dana.");
      setDeleting(null);
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <Button onClick={() => setAdding(true)}>
          <Plus className="h-4 w-4" /> Tambah Sumber Dana
        </Button>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
          Belum ada sumber dana. Tambahkan dompet atau rekeningmu.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map(({ source, balance }) => (
            <Card key={source.id} className={cn(!source.is_active && "opacity-60")}>
              <CardContent className="space-y-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold leading-tight">{source.name}</p>
                    <p className="text-xs text-muted-foreground">{TYPE_LABELS[source.type]}</p>
                  </div>
                  <Badge variant={source.is_active ? "success" : "secondary"}>
                    {source.is_active ? "Aktif" : "Nonaktif"}
                  </Badge>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">Saldo saat ini</p>
                  <p
                    className={cn(
                      "text-xl font-bold tabular-nums",
                      balance < 0 && "text-danger"
                    )}
                  >
                    {formatRupiah(balance)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Saldo awal {formatRupiah(Number(source.initial_balance))}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1 border-t pt-2">
                  <Button variant="ghost" size="sm" onClick={() => setEditing(source)}>
                    <Pencil className="h-4 w-4" /> Ubah
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => toggleActive({ source, balance })}>
                    <Power className="h-4 w-4" />
                    {source.is_active ? "Nonaktifkan" : "Aktifkan"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => setDeleting(source)}
                  >
                    <Trash2 className="h-4 w-4" /> Hapus
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <SourceForm open={adding} onOpenChange={setAdding} />
      <SourceForm open={!!editing} onOpenChange={(o) => !o && setEditing(null)} initial={editing} />

      <ConfirmDialog
        open={!!deleting}
        title="Hapus Sumber Dana?"
        description={
          deleting
            ? `“${deleting.name}” akan dihapus permanen. Sumber yang sudah memiliki transaksi hanya bisa dinonaktifkan.`
            : ""
        }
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

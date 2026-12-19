"use client";

import { useState, useTransition } from "react";
import {
  CreditCard,
  Landmark,
  Loader2,
  Pencil,
  Plus,
  Power,
  Smartphone,
  Trash2,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { deleteSource, setSourceActive } from "@/lib/actions/sources";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { SourceForm } from "@/components/SourceForm";
import { WalletIllustration } from "@/components/brand/FinanceIllustrations";
import type { Source, SourceType } from "@/lib/types";

const SOURCE_META: Record<
  SourceType,
  { label: string; icon: LucideIcon; iconBg: string; iconColor: string; accentStrip: string }
> = {
  dompet: {
    label: "Dompet",
    icon: Wallet,
    iconBg: "bg-pastel-purple/85 dark:bg-secondary",
    iconColor: "text-primary",
    accentStrip: "from-pastel-purple/60 to-transparent",
  },
  rekening: {
    label: "Rekening Bank",
    icon: Landmark,
    iconBg: "bg-pastel-blue/65 dark:bg-info/20",
    iconColor: "text-info",
    accentStrip: "from-pastel-blue/55 to-transparent",
  },
  "e-wallet": {
    label: "E-Wallet",
    icon: Smartphone,
    iconBg: "bg-pastel-mint/90 dark:bg-success/20",
    iconColor: "text-success",
    accentStrip: "from-pastel-mint/65 to-transparent",
  },
  lainnya: {
    label: "Lainnya",
    icon: CreditCard,
    iconBg: "bg-pastel-pink/80 dark:bg-danger/20",
    iconColor: "text-danger",
    accentStrip: "from-pastel-pink/60 to-transparent",
  },
};

export interface SourceRow {
  source: Source;
  balance: number;
  txCount: number;
  contribCount: number;
}

export function SourceListView({
  rows,
  totalActive,
}: {
  rows: SourceRow[];
  totalActive: number;
}) {
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<Source | null>(null);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<SourceRow | null>(null);

  const activeCount = rows.filter((r) => r.source.is_active).length;
  const inactiveCount = rows.length - activeCount;

  const toggleActive = (row: SourceRow) => {
    startTransition(async () => {
      const res = await setSourceActive(row.source.id, !row.source.is_active);
      if (res.ok) toast.success(res.message);
      else toast.error(res.error || "Gagal mengubah status.");
    });
  };

  const confirmDelete = () => {
    if (!deleting) return;
    const id = deleting.source.id;
    startTransition(async () => {
      const res = await deleteSource(id);
      if (res.ok) toast.success(res.message);
      else if (res.code === "HAS_TRANSACTIONS" || res.code === "HAS_CONTRIBUTIONS")
        toast.warning(res.error!);
      else toast.error(res.error || "Gagal menghapus sumber dana.");
      setDeleting(null);
    });
  };

  const deleteDescription = (row: SourceRow | null) => {
    if (!row) return "";
    const parts: string[] = [];
    if (row.txCount > 0) parts.push(`${row.txCount} transaksi`);
    if (row.contribCount > 0) parts.push(`${row.contribCount} catatan tabungan`);

    if (parts.length > 0) {
      return `“${row.source.name}” saat ini masih terhubung ke ${parts.join(" dan ")}.\nSumber dana yang sudah digunakan tidak dapat dihapus permanen — gunakan tombol Nonaktifkan agar riwayat tetap utuh.`;
    }
    return `“${row.source.name}” belum memiliki transaksi dan akan dihapus permanen. Lanjutkan?`;
  };

  return (
    <div className="space-y-5">
      {/* Hero Ringkasan Saldo & Jumlah Sumber Dana */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[hsl(var(--surface-mint))] via-[hsl(var(--surface-blue))]/65 to-[hsl(var(--surface-lavender))]/45 p-5 shadow-soft sm:p-6 dark:from-success/20 dark:via-secondary/50 dark:to-card">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/85 text-success shadow-sm dark:bg-card">
                <Wallet className="h-4 w-4" />
              </span>
              <p className="text-xs font-semibold text-pastel-ink/75 dark:text-foreground/80">
                Total Saldo Aktif
              </p>
            </div>
            <p className="text-2xl font-bold tracking-tight tabular-nums text-pastel-ink sm:text-3xl dark:text-foreground">
              {formatRupiah(totalActive)}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <Badge variant="outline" className="border-white/70 bg-white/80 dark:bg-card/80">
                {rows.length} sumber dana
              </Badge>
              <Badge variant="success" className="bg-white/80 dark:bg-card/80">
                {activeCount} aktif
              </Badge>
              {inactiveCount > 0 && (
                <Badge variant="secondary" className="bg-white/80 dark:bg-card/80">
                  {inactiveCount} nonaktif
                </Badge>
              )}
            </div>
          </div>

          <Button onClick={() => setAdding(true)} size="lg" className="rounded-2xl shadow-soft">
            <Plus className="h-4 w-4" /> Tambah Sumber Dana
          </Button>
        </div>
      </div>

      {/* Empty State */}
      {rows.length === 0 ? (
        <Card className="border-dashed border-border">
          <CardContent className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <WalletIllustration className="mb-3 w-36" />
            <p className="text-base font-semibold text-foreground">Belum ada sumber dana</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Tambahkan dompet, rekening bank, atau e-wallet agar kamu bisa mulai mencatat transaksi.
            </p>
            <Button onClick={() => setAdding(true)} className="mt-4 rounded-2xl">
              <Plus className="h-4 w-4" /> Tambah Sumber Dana
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((row) => {
            const { source, balance, txCount, contribCount } = row;
            const meta = SOURCE_META[source.type] ?? SOURCE_META.lainnya;
            const Icon = meta.icon;
            const usageCount = txCount + contribCount;

            return (
              <Card
                key={source.id}
                className={cn(
                  "group relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft-lg",
                  !source.is_active && "opacity-70"
                )}
              >
                {/* Aksen strip pastel halus di atas kartu */}
                <div
                  className={cn(
                    "pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b opacity-60 dark:opacity-15",
                    meta.accentStrip
                  )}
                  aria-hidden
                />

                <CardContent className="relative space-y-4 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={cn(
                          "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-sm",
                          meta.iconBg,
                          meta.iconColor
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-bold leading-snug text-foreground">
                          {source.name}
                        </p>
                        <p className="text-xs font-medium text-muted-foreground">{meta.label}</p>
                      </div>
                    </div>
                    <Badge
                      variant={source.is_active ? "success" : "secondary"}
                      className="shrink-0"
                    >
                      {source.is_active ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </div>

                  <div className="rounded-2xl bg-muted/45 p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Saldo saat ini
                    </p>
                    <p
                      className={cn(
                        "mt-1 text-xl font-bold tracking-tight tabular-nums",
                        balance < 0 ? "text-danger" : "text-foreground"
                      )}
                    >
                      {formatRupiah(balance)}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 text-[11px] text-muted-foreground">
                      <span>Awal {formatRupiah(Number(source.initial_balance))}</span>
                      <span>
                        {usageCount > 0 ? `${usageCount} riwayat` : "Belum ada transaksi"}
                      </span>
                    </div>
                    {balance < 0 && (
                      <p className="mt-1.5 text-[11px] font-medium text-danger">
                        Saldo negatif — periksa catatan pengeluaran atau saldo awal.
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1 border-t border-border/60 pt-2.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 rounded-lg px-2.5 text-xs hover:bg-pastel-purple/55 hover:text-primary"
                      onClick={() => setEditing(source)}
                    >
                      <Pencil className="h-3.5 w-3.5" /> Ubah
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 rounded-lg px-2.5 text-xs"
                      disabled={pending}
                      onClick={() => toggleActive(row)}
                    >
                      <Power className="h-3.5 w-3.5" />
                      {source.is_active ? "Nonaktifkan" : "Aktifkan"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-auto h-8 rounded-lg px-2.5 text-xs text-destructive hover:bg-pastel-pink/70 hover:text-destructive"
                      onClick={() => setDeleting(row)}
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Hapus
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <SourceForm open={adding} onOpenChange={setAdding} />
      <SourceForm open={!!editing} onOpenChange={(o) => !o && setEditing(null)} initial={editing} />

      <ConfirmDialog
        open={!!deleting}
        title={
          deleting && deleting.txCount + deleting.contribCount > 0
            ? "Sumber Dana Masih Digunakan"
            : "Hapus Sumber Dana?"
        }
        description={deleteDescription(deleting)}
        confirmLabel={
          deleting && deleting.txCount + deleting.contribCount > 0 ? "Coba Hapus" : "Hapus"
        }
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

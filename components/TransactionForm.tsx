"use client";

import { useEffect, useState, useTransition } from "react";
import { ArrowDownLeft, ArrowUpRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createTransaction, updateTransaction } from "@/lib/actions/transactions";
import { transactionSchema, type TransactionValues } from "@/lib/validators";
import { useZodForm } from "@/lib/useZodForm";
import { formatDigits } from "@/lib/format";
import { jakartaLocalToISO, isoToJakartaLocal, nowJakartaLocalInput } from "@/lib/time";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RupiahInput } from "@/components/RupiahInput";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import type { Category, Source, TransactionWithRefs } from "@/lib/types";

interface TransactionFormProps {
  type: "income" | "expense";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sources: Source[];
  categories: Category[];
  initial?: TransactionWithRefs | null;
}

/**
 * Form tambah & ubah pemasukan/pengeluaran:
 * sumber dana, kategori, nominal, tanggal & jam (WIB), catatan.
 * Menampilkan peringatan konfirmasi bila pengeluaran membuat saldo negatif.
 */
export function TransactionForm({
  type,
  open,
  onOpenChange,
  sources,
  categories,
  initial,
}: TransactionFormProps) {
  const [pending, startTransition] = useTransition();
  const [warning, setWarning] = useState<string | null>(null);
  const income = type === "income";

  const defaults = () => ({
    type,
    source_id: initial?.source_id ?? "",
    category_id: initial?.category_id ?? "",
    // Format ribuan sejak awal saat mode edit agar tampilan Rupiah langsung rapi
    amount: initial ? formatDigits(String(initial.amount)) : "",
    note: initial?.note ?? "",
    transaction_at: initial ? isoToJakartaLocal(initial.transaction_at) : nowJakartaLocalInput(),
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useZodForm(transactionSchema, { defaultValues: defaults() });

  // Selalu isi ulang form sesuai data terbaru saat dialog dibuka atau data edit berubah
  useEffect(() => {
    if (open) reset(defaults());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial?.id]);

  const sourceId = watch("source_id");
  const categoryId = watch("category_id");

  const submit = (values: TransactionValues, confirmNegative = false) => {
    startTransition(async () => {
      const payload: TransactionValues = {
        ...values,
        transaction_at: jakartaLocalToISO(values.transaction_at),
      };
      const res = initial
        ? await updateTransaction(initial.id, payload, { confirmNegative })
        : await createTransaction(payload, { confirmNegative });

      if (res.ok) {
        toast.success(res.message);
        reset();
        onOpenChange(false);
        setWarning(null);
      } else if (res.code === "NEGATIVE_BALANCE" && res.warning) {
        setWarning(res.warning);
      } else {
        toast.error(res.error || "Gagal menyimpan transaksi.");
      }
    });
  };

  const handleOpen = (o: boolean) => {
    if (!o) {
      reset(defaults());
      setWarning(null);
    }
    onOpenChange(o);
  };

  const filteredCategories = categories.filter((c) => c.type === type);
  const availableSources = sources.filter((s) => s.is_active || s.id === initial?.source_id);

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl",
                  income
                    ? "bg-pastel-mint text-success dark:bg-success/20"
                    : "bg-pastel-pink text-danger dark:bg-danger/20"
                )}
              >
                {income ? (
                  <ArrowDownLeft className="h-5 w-5" />
                ) : (
                  <ArrowUpRight className="h-5 w-5" />
                )}
              </span>
              <div>
                <DialogTitle>
                  {initial ? "Ubah" : "Tambah"} {income ? "Pemasukan" : "Pengeluaran"}
                </DialogTitle>
                <DialogDescription className="mt-0.5">
                  Isi rincian transaksi. Waktu mengikuti zona WIB (Asia/Jakarta).
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <form
            onSubmit={handleSubmit((v) => submit(v as unknown as TransactionValues))}
            className="space-y-4 pt-1"
            noValidate
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Sumber Dana</Label>
                <Select
                  value={sourceId || undefined}
                  onValueChange={(v) => setValue("source_id", v, { shouldValidate: true })}
                >
                  <SelectTrigger aria-label="Sumber dana">
                    <SelectValue placeholder="Pilih sumber dana" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableSources.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.source_id && (
                  <p className="text-xs text-destructive">{errors.source_id.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label>Kategori</Label>
                <Select
                  value={categoryId || undefined}
                  onValueChange={(v) => setValue("category_id", v, { shouldValidate: true })}
                >
                  <SelectTrigger aria-label="Kategori">
                    <SelectValue placeholder="Pilih kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredCategories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category_id && (
                  <p className="text-xs text-destructive">{errors.category_id.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="amount">Nominal</Label>
              <RupiahInput
                id="amount"
                value={String(watch("amount") ?? "")}
                onChange={(v) => setValue("amount", v, { shouldValidate: true })}
              />
              {errors.amount && (
                <p className="text-xs text-destructive">{String(errors.amount.message)}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="transaction_at">Tanggal &amp; Jam Transaksi</Label>
              <Input
                id="transaction_at"
                type="datetime-local"
                {...register("transaction_at")}
                aria-describedby="datetime-hint"
              />
              <p id="datetime-hint" className="text-xs text-muted-foreground">
                Format tampilan: dd/mm/yyyy HH:mm (24 jam, WIB)
              </p>
              {errors.transaction_at && (
                <p className="text-xs text-destructive">{errors.transaction_at.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="note">Catatan (opsional)</Label>
              <Textarea
                id="note"
                rows={2}
                placeholder={income ? "Mis. bonus proyek bulan ini" : "Mis. makan siang bersama teman"}
                {...register("note")}
              />
              {errors.note && <p className="text-xs text-destructive">{errors.note.message}</p>}
            </div>

            <DialogFooter className="pt-1">
              <Button type="button" variant="outline" onClick={() => handleOpen(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={pending}>
                {pending && <Loader2 className="h-4 w-4 animate-spin" />}
                {initial ? "Simpan Perubahan" : "Simpan Transaksi"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Konfirmasi bila saldo sumber dana menjadi negatif */}
      <ConfirmDialog
        open={!!warning}
        title="Saldo Sumber Dana Kurang"
        description={warning ?? ""}
        confirmLabel="Tetap simpan"
        loading={pending}
        onConfirm={() => {
          const values = watch();
          setWarning(null);
          submit(values as unknown as TransactionValues, true);
        }}
        onCancel={() => setWarning(null)}
      />
    </>
  );
}

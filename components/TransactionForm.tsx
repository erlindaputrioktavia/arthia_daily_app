"use client";

import { useEffect, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createTransaction, updateTransaction } from "@/lib/actions/transactions";
import { transactionSchema, type TransactionValues } from "@/lib/validators";
import { useZodForm } from "@/lib/useZodForm";
import { jakartaLocalToISO, isoToJakartaLocal, nowJakartaLocalInput } from "@/lib/time";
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
 * Form pemasukan/pengeluaran (FR-3.1, FR-4.1):
 * sumber dana, kategori, nominal, tanggal & jam (dd/mm/yyyy HH:mm), catatan.
 * FR-4.3: peringatan bila pengeluaran membuat saldo negatif.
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

  const defaults = () => ({
    type,
    source_id: initial?.source_id ?? "",
    category_id: initial?.category_id ?? "",
    amount: initial ? String(initial.amount) : "",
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

  // Selalu isi ulang form sesuai data terbaru saat dialog dibuka
  useEffect(() => {
    if (open) reset(defaults());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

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

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {initial ? "Ubah" : "Tambah"} {type === "income" ? "Pemasukan" : "Pengeluaran"}
            </DialogTitle>
            <DialogDescription>
              Isi rincian transaksi. Waktu mengikuti zona WIB (Asia/Jakarta).
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleSubmit((v) => submit(v as unknown as TransactionValues))}
            className="space-y-4"
            noValidate
          >            <div className="space-y-1.5">
              <Label>Sumber Dana</Label>
              <Select
                value={sourceId || undefined}
                onValueChange={(v) => setValue("source_id", v, { shouldValidate: true })}
              >
                <SelectTrigger aria-label="Sumber dana">
                  <SelectValue placeholder="Pilih sumber dana" />
                </SelectTrigger>
                <SelectContent>
                  {sources
                    .filter((s) => s.is_active || s.id === initial?.source_id)
                    .map((s) => (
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
              <Label htmlFor="transaction_at">Tanggal & Jam Transaksi</Label>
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
                placeholder="Mis. makan siang di kantin"
                {...register("note")}
              />
              {errors.note && <p className="text-xs text-destructive">{errors.note.message}</p>}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => handleOpen(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={pending}>
                {pending && <Loader2 className="h-4 w-4 animate-spin" />}
                Simpan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* FR-4.3 — konfirmasi bila saldo sumber dana jadi negatif */}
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

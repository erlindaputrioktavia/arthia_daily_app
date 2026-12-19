"use client";

import { useEffect, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createBudget, updateBudget } from "@/lib/actions/budgets";
import { budgetSchema, type BudgetValues } from "@/lib/validators";
import { useZodForm } from "@/lib/useZodForm";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RupiahInput } from "@/components/RupiahInput";
import type { Budget, Category } from "@/lib/types";

const TOTAL = "__total__";

interface BudgetFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  month: string; // 'YYYY-MM'
  categories: Category[];
  initial?: { budget: Budget } | null;
}

/** FR-6.1 — anggaran bulanan: total (semua kategori) dan/atau per kategori. */
export function BudgetForm({ open, onOpenChange, month, categories, initial }: BudgetFormProps) {
  const [pending, startTransition] = useTransition();
  const editing = initial?.budget ?? null;

  const defaults = () => ({
    category_id: editing?.category_id ?? TOTAL,
    month: editing ? editing.month.slice(0, 7) : month,
    amount_limit: editing ? String(editing.amount_limit) : "",
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useZodForm(budgetSchema, { defaultValues: defaults() });

  // Selalu isi ulang form sesuai data terbaru saat dialog dibuka
  useEffect(() => {
    if (open) reset(defaults());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleOpen = (o: boolean) => {
    if (!o) reset(defaults());
    onOpenChange(o);
  };

  const onSubmit = (values: BudgetValues) => {
    const payload = {
      ...values,
      category_id: values.category_id === TOTAL ? "" : values.category_id,
    };
    startTransition(async () => {
      const res = editing
        ? await updateBudget(editing.id, payload as unknown as BudgetValues)
        : await createBudget(payload as unknown as BudgetValues);
      if (res.ok) {
        toast.success(res.message);
        handleOpen(false);
      } else {
        toast.error(res.error || "Gagal menyimpan anggaran.");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editing ? "Ubah" : "Tambah"} Anggaran</DialogTitle>
          <DialogDescription>
            Pengeluaran dibandingkan batas anggaran akan memicu notifikasi otomatis (50%, 80%,
            100%, &gt;100%).
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit((v) => onSubmit(v as unknown as BudgetValues))}
          className="space-y-4"
          noValidate
        >
          <div className="space-y-1.5">
            <Label htmlFor="budget-month">Bulan</Label>
            <Input id="budget-month" type="month" {...register("month")} />
            {errors.month && <p className="text-xs text-destructive">{errors.month.message}</p>}
          </div>

          <div className="space-y-1.5">
            <span className="text-sm font-medium">Kategori</span>
            <Select
              value={watch("category_id")}
              onValueChange={(v) => setValue("category_id", v, { shouldValidate: true })}
            >
              <SelectTrigger aria-label="Kategori anggaran">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={TOTAL}>Semua kategori (anggaran total)</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Satu anggaran per bulan untuk tiap kategori.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="budget-limit">Batas Anggaran</Label>
            <RupiahInput
              id="budget-limit"
              value={String(watch("amount_limit") ?? "")}
              onChange={(v) => setValue("amount_limit", v, { shouldValidate: true })}
            />
            {errors.amount_limit && (
              <p className="text-xs text-destructive">{String(errors.amount_limit.message)}</p>
            )}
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
  );
}

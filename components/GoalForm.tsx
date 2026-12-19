"use client";

import { useEffect, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createGoal, updateGoal } from "@/lib/actions/savings";
import { goalSchema, type GoalValues } from "@/lib/validators";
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
import { RupiahInput } from "@/components/RupiahInput";
import type { GoalRow } from "@/components/GoalCards";

interface GoalFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: GoalRow | null;
}

/**
 * FR-7.1 — buat/ubah target tabungan.
 * Target sistem (dana darurat & tabungan) hanya bisa ubah nama & tenggat;
 * nominalnya mengikuti pemasukan (FR-7.3).
 */
export function GoalForm({ open, onOpenChange, initial }: GoalFormProps) {
  const [pending, startTransition] = useTransition();
  const isSystem = initial?.isSystem ?? false;

  const defaults = () => ({
    name: initial?.goal.name ?? "",
    type: (initial?.goal.type ?? "lainnya") as GoalValues["type"],
    target_amount: initial && !isSystem ? String(initial.goal.target_amount) : "",
    deadline: initial?.goal.deadline ?? "",
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useZodForm(goalSchema, { defaultValues: defaults() });

  // Selalu isi ulang form sesuai data terbaru saat dialog dibuka
  useEffect(() => {
    if (open) reset(defaults());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleOpen = (o: boolean) => {
    if (!o) reset(defaults());
    onOpenChange(o);
  };

  const onSubmit = (values: GoalValues) => {
    // Target sistem: nominal tidak diedit manual (FR-7.3)
    const payload: GoalValues = isSystem
      ? { ...values, target_amount: initial?.target || 1 }
      : values;
    startTransition(async () => {
      const res = initial ? await updateGoal(initial.goal.id, payload) : await createGoal(payload);
      if (res.ok) {
        toast.success(res.message);
        handleOpen(false);
      } else {
        toast.error(res.error || "Gagal menyimpan target.");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{initial ? "Ubah" : "Tambah"} Target Tabungan</DialogTitle>
          <DialogDescription>
            {isSystem
              ? "Target sistem menghitung nominalnya otomatis dari pemasukan bulananmu — kamu hanya bisa mengubah nama & tenggat."
              : "Tentukan nama, nominal target, dan tenggat (opsional)."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit((v) => onSubmit(v as unknown as GoalValues))}
          className="space-y-4"
          noValidate
        >
          <div className="space-y-1.5">
            <Label htmlFor="goal-name">Nama Target</Label>
            <Input
              id="goal-name"
              placeholder="Mis. Liburan ke Jogja"
              {...register("name")}
              autoFocus
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="goal-target">Nominal Target</Label>
            {isSystem ? (
              <Input
                id="goal-target"
                value={`Rp ${new Intl.NumberFormat("id-ID").format(initial?.target ?? 0)} (otomatis dari pemasukan)`}
                disabled
              />
            ) : (
              <>
                <RupiahInput
                  id="goal-target"
                  value={String(watch("target_amount") ?? "")}
                  onChange={(v) => setValue("target_amount", v, { shouldValidate: true })}
                />
                {errors.target_amount && (
                  <p className="text-xs text-destructive">
                    {String(errors.target_amount.message)}
                  </p>
                )}
              </>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="goal-deadline">Tenggat (opsional)</Label>
            <Input id="goal-deadline" type="date" {...register("deadline")} />
            <p className="text-xs text-muted-foreground">Kosongkan bila tidak ada tenggat waktu.</p>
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

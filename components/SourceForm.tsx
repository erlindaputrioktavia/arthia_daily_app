"use client";

import { useEffect, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createSource, updateSource } from "@/lib/actions/sources";
import { sourceSchema, type SourceValues } from "@/lib/validators";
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
import type { Source } from "@/lib/types";

const TYPE_LABELS: Record<string, string> = {
  dompet: "Dompet",
  rekening: "Rekening",
  "e-wallet": "E-Wallet",
  lainnya: "Lainnya",
};

interface SourceFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Source | null;
}

/** FR-2.1 / FR-2.2 — tambah & ubah sumber dana (nama, tipe, saldo awal). */
export function SourceForm({ open, onOpenChange, initial }: SourceFormProps) {
  const [pending, startTransition] = useTransition();

  const defaults = () => ({
    name: initial?.name ?? "",
    type: (initial?.type ?? "dompet") as SourceValues["type"],
    initial_balance: initial ? String(initial.initial_balance) : "",
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useZodForm(sourceSchema, { defaultValues: defaults() });

  // Selalu isi ulang form sesuai data terbaru saat dialog dibuka
  useEffect(() => {
    if (open) reset(defaults());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleOpen = (o: boolean) => {
    if (!o) reset(defaults());
    onOpenChange(o);
  };

  const onSubmit = (values: SourceValues) => {
    startTransition(async () => {
      const res = initial ? await updateSource(initial.id, values) : await createSource(values);
      if (res.ok) {
        toast.success(res.message);
        handleOpen(false);
      } else {
        toast.error(res.error || "Gagal menyimpan sumber dana.");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{initial ? "Ubah" : "Tambah"} Sumber Dana</DialogTitle>
          <DialogDescription>
            Dompet, rekening bank, e-wallet, atau lainnya. Saldo akhir dihitung otomatis dari
            transaksi.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit((v) => onSubmit(v as unknown as SourceValues))} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="source-name">Nama</Label>
            <Input
              id="source-name"
              placeholder="Mis. Dompet Utama"
              {...register("name")}
              autoFocus
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-1.5">
            <span className="text-sm font-medium">Tipe</span>
            <Select
              value={watch("type")}
              onValueChange={(v) => setValue("type", v as SourceValues["type"], { shouldValidate: true })}
            >
              <SelectTrigger aria-label="Tipe sumber dana">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(TYPE_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.type && <p className="text-xs text-destructive">{errors.type.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="source-balance">Saldo Awal</Label>
            <RupiahInput
              id="source-balance"
              value={String(watch("initial_balance") ?? "")}
              onChange={(v) => setValue("initial_balance", v, { shouldValidate: true })}
            />
            <p className="text-xs text-muted-foreground">
              Saldo saat pertama kali ditambahkan; bisa 0.
            </p>
            {errors.initial_balance && (
              <p className="text-xs text-destructive">{String(errors.initial_balance.message)}</p>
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

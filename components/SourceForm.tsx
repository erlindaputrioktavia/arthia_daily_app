"use client";

import { useEffect, useTransition } from "react";
import { CreditCard, Landmark, Loader2, Smartphone, Wallet, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { createSource, updateSource } from "@/lib/actions/sources";
import { sourceSchema, type SourceValues } from "@/lib/validators";
import { useZodForm } from "@/lib/useZodForm";
import { formatDigits } from "@/lib/format";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RupiahInput } from "@/components/RupiahInput";
import type { Source, SourceType } from "@/lib/types";

const TYPE_OPTIONS: {
  value: SourceType;
  label: string;
  icon: LucideIcon;
  badgeClass: string;
}[] = [
  {
    value: "dompet",
    label: "Dompet",
    icon: Wallet,
    badgeClass: "bg-pastel-purple text-primary dark:bg-secondary",
  },
  {
    value: "rekening",
    label: "Rekening Bank",
    icon: Landmark,
    badgeClass: "bg-pastel-blue/70 text-info dark:bg-info/20",
  },
  {
    value: "e-wallet",
    label: "E-Wallet",
    icon: Smartphone,
    badgeClass: "bg-pastel-mint text-success dark:bg-success/20",
  },
  {
    value: "lainnya",
    label: "Lainnya",
    icon: CreditCard,
    badgeClass: "bg-pastel-pink text-danger dark:bg-danger/20",
  },
];

interface SourceFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Source | null;
}

/** Form tambah & ubah sumber dana (nama, jenis, saldo awal). */
export function SourceForm({ open, onOpenChange, initial }: SourceFormProps) {
  const [pending, startTransition] = useTransition();

  const defaults = () => ({
    name: initial?.name ?? "",
    type: (initial?.type ?? "dompet") as SourceValues["type"],
    // Format ribuan sejak awal saat mode edit
    initial_balance: initial ? formatDigits(String(initial.initial_balance)) : "",
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useZodForm(sourceSchema, { defaultValues: defaults() });

  useEffect(() => {
    if (open) reset(defaults());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial?.id]);

  const handleOpen = (o: boolean) => {
    if (!o) reset(defaults());
    onOpenChange(o);
  };

  const selectedType = watch("type");
  const currentMeta =
    TYPE_OPTIONS.find((opt) => opt.value === selectedType) ?? TYPE_OPTIONS[0];
  const HeaderIcon = currentMeta.icon;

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
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl",
                currentMeta.badgeClass
              )}
            >
              <HeaderIcon className="h-5 w-5" />
            </span>
            <div>
              <DialogTitle>{initial ? "Ubah" : "Tambah"} Sumber Dana</DialogTitle>
              <DialogDescription className="mt-0.5">
                Saldo akhir dihitung otomatis dari saldo awal, transaksi, dan tabungan.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form
          onSubmit={handleSubmit((v) => onSubmit(v as unknown as SourceValues))}
          className="space-y-4 pt-1"
          noValidate
        >
          <div className="space-y-1.5">
            <Label htmlFor="source-name">Nama Sumber Dana</Label>
            <Input
              id="source-name"
              placeholder="Mis. Dompet Utama, BCA, atau GoPay"
              {...register("name")}
              autoFocus
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Jenis Sumber Dana</Label>
            <Select
              value={selectedType}
              onValueChange={(v) =>
                setValue("type", v as SourceValues["type"], { shouldValidate: true })
              }
            >
              <SelectTrigger aria-label="Tipe sumber dana">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TYPE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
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
              Saldo saat pertama kali ditambahkan; boleh diisi 0.
            </p>
            {errors.initial_balance && (
              <p className="text-xs text-destructive">{String(errors.initial_balance.message)}</p>
            )}
          </div>

          <DialogFooter className="pt-1">
            <Button type="button" variant="outline" onClick={() => handleOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="h-4 w-4 animate-spin" />}
              {initial ? "Simpan Perubahan" : "Simpan Sumber Dana"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

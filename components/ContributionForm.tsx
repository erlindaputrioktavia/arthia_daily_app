"use client";

import { useEffect, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { addContribution } from "@/lib/actions/savings";
import { contributionSchema, type ContributionValues } from "@/lib/validators";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RupiahInput } from "@/components/RupiahInput";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import type { GoalRow } from "@/components/GoalCards";
import type { Source } from "@/lib/types";

interface ContributionFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  goals: GoalRow[];
  sources: Source[];
  initialGoalId?: string;
}

/**
 * FR-7.2 — setoran/penarikan ke target tabungan.
 * Setoran mengurangi saldo sumber dana; penarikan menambahnya
 * (disimpan sebagai amount negatif).
 */
export function ContributionForm({
  open,
  onOpenChange,
  goals,
  sources,
  initialGoalId,
}: ContributionFormProps) {
  const [pending, startTransition] = useTransition();
  const [warning, setWarning] = useState<string | null>(null);

  const defaults = () => ({
    goal_id: initialGoalId ?? goals[0]?.goal.id ?? "",
    source_id: "",
    mode: "setor" as const,
    amount: "",
    note: "",
    contributed_at: nowJakartaLocalInput(),
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useZodForm(contributionSchema, { defaultValues: defaults() });

  // Selalu isi ulang form sesuai data terbaru saat dialog dibuka
  useEffect(() => {
    if (open) reset(defaults());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleOpen = (o: boolean) => {
    if (!o) {
      reset(defaults());
      setWarning(null);
    }
    onOpenChange(o);
  };

  const submit = (values: ContributionValues, confirmNegative = false) => {
    startTransition(async () => {
      const res = await addContribution(
        { ...values, contributed_at: jakartaLocalToISO(values.contributed_at) },
        { confirmNegative }
      );
      if (res.ok) {
        toast.success(res.message);
        handleOpen(false);
      } else if (res.code === "NEGATIVE_BALANCE" && res.warning) {
        setWarning(res.warning);
      } else {
        toast.error(res.error || "Gagal menyimpan setoran.");
      }
    });
  };

  const activeSources = sources.filter((s) => s.is_active);
  const mode = watch("mode");

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Setor / Tarik Tabungan</DialogTitle>
            <DialogDescription>
              Setoran mengurangi saldo sumber dana; penarikan menambahnya. Catatan tersimpan
              terpisah dari pemasukan/pengeluaran.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleSubmit((v) => submit(v as unknown as ContributionValues))}
            className="space-y-4"
            noValidate
          >
            <div className="space-y-1.5">
              <span className="text-sm font-medium">Jenis</span>
              <Tabs
                value={mode}
                onValueChange={(v) => setValue("mode", v as "setor" | "tarik", { shouldValidate: true })}
              >
                <TabsList className="w-full">
                  <TabsTrigger value="setor" className="flex-1">
                    Setor
                  </TabsTrigger>
                  <TabsTrigger value="tarik" className="flex-1">
                    Tarik
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="space-y-1.5">
              <Label>Target</Label>
              <Select
                value={watch("goal_id") || undefined}
                onValueChange={(v) => setValue("goal_id", v, { shouldValidate: true })}
              >
                <SelectTrigger aria-label="Target tabungan">
                  <SelectValue placeholder="Pilih target" />
                </SelectTrigger>
                <SelectContent>
                  {goals.map((g) => (
                    <SelectItem key={g.goal.id} value={g.goal.id}>
                      {g.goal.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.goal_id && <p className="text-xs text-destructive">{errors.goal_id.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>Sumber Dana</Label>
              <Select
                value={watch("source_id") || undefined}
                onValueChange={(v) => setValue("source_id", v, { shouldValidate: true })}
              >
                <SelectTrigger aria-label="Sumber dana">
                  <SelectValue placeholder="Pilih sumber dana" />
                </SelectTrigger>
                <SelectContent>
                  {activeSources.map((s) => (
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
              <Label htmlFor="contrib-amount">Nominal</Label>
              <RupiahInput
                id="contrib-amount"
                value={String(watch("amount") ?? "")}
                onChange={(v) => setValue("amount", v, { shouldValidate: true })}
              />
              {errors.amount && (
                <p className="text-xs text-destructive">{String(errors.amount.message)}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="contrib-at">Tanggal & Jam</Label>
              <Input id="contrib-at" type="datetime-local" {...register("contributed_at")} />
              <p className="text-xs text-muted-foreground">Format tampilan: dd/mm/yyyy HH:mm (WIB)</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="contrib-note">Catatan (opsional)</Label>
              <Textarea id="contrib-note" rows={2} placeholder="Mis. nabung bulanan" {...register("note")} />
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

      <ConfirmDialog
        open={!!warning}
        title="Saldo Sumber Dana Kurang"
        description={warning ?? ""}
        confirmLabel="Tetap simpan"
        loading={pending}
        onConfirm={() => {
          const values = watch() as unknown as ContributionValues;
          setWarning(null);
          submit(values, true);
        }}
        onCancel={() => setWarning(null)}
      />
    </>
  );
}

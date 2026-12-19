"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { contributionSchema, goalSchema, type ContributionValues, type GoalValues } from "@/lib/validators";
import { syncSystemGoalTargets } from "@/lib/goals";
import { formatRupiah } from "@/lib/format";
import type { ActionResult } from "@/lib/types";

function err(message: string, code?: string): ActionResult {
  return { ok: false, error: message, code };
}

function revalidateAll() {
  revalidatePath("/", "layout");
}

/** FR-7.1 — buat target tabungan tambahan (tipe lainnya; sistem otomatis dana_darurat & tabungan) */
export async function createGoal(values: GoalValues): Promise<ActionResult> {
  const parsed = goalSchema.safeParse(values);
  if (!parsed.success) return err(parsed.error.errors[0].message);
  const data = parsed.data;

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return err("Sesi berakhir. Silakan login lagi.");

  const { error } = await supabase.from("savings_goals").insert({
    user_id: user.id,
    name: data.name,
    type: data.type,
    target_amount: data.target_amount,
    deadline: data.deadline || null,
  });
  if (error) return err("Gagal menyimpan target tabungan.");

  revalidateAll();
  return { ok: true, message: "Target tabungan ditambahkan." };
}

/** FR-7.1 — ubah target; nominal sistem (dana_darurat/tabungan) mengikuti pemasukan */
export async function updateGoal(id: string, values: GoalValues): Promise<ActionResult> {
  const parsed = goalSchema.safeParse(values);
  if (!parsed.success) return err(parsed.error.errors[0].message);
  const data = parsed.data;

  const supabase = createClient();
  const { data: goal } = await supabase
    .from("savings_goals")
    .select("type")
    .eq("id", id)
    .single();
  if (!goal) return err("Target tidak ditemukan.");

  const isSystem = goal.type === "dana_darurat" || goal.type === "tabungan";
  const { error } = await supabase
    .from("savings_goals")
    .update({
      name: data.name,
      deadline: data.deadline || null,
      // nominal target sistem tidak diedit manual (FR-7.3)
      ...(isSystem ? {} : { target_amount: data.target_amount, type: data.type }),
    })
    .eq("id", id);
  if (error) return err("Gagal mengubah target tabungan.");

  revalidateAll();
  return { ok: true, message: "Target tabungan diperbarui." };
}

/** Target sistem tidak boleh dihapus (dibuat otomatis); hanya tipe lainnya */
export async function deleteGoal(id: string): Promise<ActionResult> {
  const supabase = createClient();
  const { data: goal } = await supabase
    .from("savings_goals")
    .select("type")
    .eq("id", id)
    .single();
  if (!goal) return err("Target tidak ditemukan.");
  if (goal.type !== "lainnya")
    return err("Target sistem (dana darurat & tabungan) tidak bisa dihapus.");

  const { error } = await supabase.from("savings_goals").delete().eq("id", id);
  if (error) return err("Gagal menghapus target tabungan.");

  revalidateAll();
  return { ok: true, message: "Target tabungan dihapus." };
}

/**
 * FR-7.2 — setoran/penarikan dicatat di savings_contributions dan
 * mengurangi/menambah saldo sumber dana (amount negatif = penarikan).
 * Setoran tidak boleh membuat saldo sumber dana negatif (sama dengan FR-4.3).
 */
export async function addContribution(
  values: ContributionValues,
  options?: { confirmNegative?: boolean }
): Promise<ActionResult> {
  const parsed = contributionSchema.safeParse(values);
  if (!parsed.success) return err(parsed.error.errors[0].message);
  const data = parsed.data;

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return err("Sesi berakhir. Silakan login lagi.");

  if (data.signedAmount > 0 && !options?.confirmNegative) {
    const { data: bal } = await supabase
      .from("v_source_balances")
      .select("balance, name")
      .eq("id", data.source_id)
      .single();
    const balance = Number(bal?.balance ?? 0);
    if (balance - data.signedAmount < 0) {
      return {
        ok: false,
        code: "NEGATIVE_BALANCE",
        warning: `Saldo ${bal?.name ?? "sumber dana"} saat ini ${formatRupiah(
          balance
        )} — setoran ini akan membuatnya menjadi ${formatRupiah(
          balance - data.signedAmount
        )}. Tetap simpan setoran?`,
      };
    }
  }

  if (data.signedAmount < 0) {
    const { data: rows } = await supabase
      .from("savings_contributions")
      .select("amount")
      .eq("goal_id", data.goal_id);
    const saved = (rows ?? []).reduce((sum, r) => sum + Number(r.amount), 0);
    if (saved + data.signedAmount < 0) {
      return err(
        `Penarikan melebihi saldo tabungan tersimpan (${formatRupiah(saved)}).`,
        "OVERDRAW"
      );
    }
  }

  const { error } = await supabase.from("savings_contributions").insert({
    user_id: user.id,
    goal_id: data.goal_id,
    source_id: data.source_id,
    amount: data.signedAmount,
    note: data.note || null,
    contributed_at: data.contributed_at,
  });
  if (error) return err("Gagal menyimpan setoran.");

  revalidateAll();
  return {
    ok: true,
    message: data.signedAmount > 0 ? "Setoran tersimpan." : "Penarikan tersimpan.",
  };
}

/** Sinkron target sistem — dipanggil aksi pemasukan & profil */
export async function refreshGoalTargets(): Promise<void> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;
  await syncSystemGoalTargets(supabase, user.id);
}

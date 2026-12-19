"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { budgetSchema, type BudgetValues } from "@/lib/validators";
import type { ActionResult } from "@/lib/types";

function err(message: string, code?: string): ActionResult {
  return { ok: false, error: message, code };
}

function revalidateAll() {
  revalidatePath("/", "layout");
}

/** FR-6.5 — setelah anggaran dibuat/diubah, minta DB mengecek ulang notifikasi. */
async function recheckAlerts(supabase: ReturnType<typeof createClient>, budgetId: string) {
  await supabase.rpc("check_budget_alerts_for_budget", { p_budget: budgetId });
}

/** FR-6.1 — buat anggaran bulanan (total dan/atau per kategori) */
export async function createBudget(values: BudgetValues): Promise<ActionResult> {
  const parsed = budgetSchema.safeParse(values);
  if (!parsed.success) return err(parsed.error.errors[0].message);
  const data = parsed.data;

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return err("Sesi berakhir. Silakan login lagi.");

  const { data: created, error } = await supabase
    .from("budgets")
    .insert({
      user_id: user.id,
      category_id: data.category_id || null,
      month: `${data.month}-01`,
      amount_limit: data.amount_limit,
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505")
      return err("Anggaran untuk bulan & kategori tersebut sudah ada.");
    return err("Gagal menyimpan anggaran.");
  }

  await recheckAlerts(supabase, created.id);
  revalidateAll();
  return { ok: true, message: "Anggaran tersimpan." };
}

/** FR-6.1 — ubah batas anggaran (pengecekan ulang alert, FR-6.5) */
export async function updateBudget(id: string, values: BudgetValues): Promise<ActionResult> {
  const parsed = budgetSchema.safeParse(values);
  if (!parsed.success) return err(parsed.error.errors[0].message);
  const data = parsed.data;

  const supabase = createClient();
  const { error } = await supabase
    .from("budgets")
    .update({
      category_id: data.category_id || null,
      month: `${data.month}-01`,
      amount_limit: data.amount_limit,
    })
    .eq("id", id);

  if (error) {
    if (error.code === "23505")
      return err("Anggaran untuk bulan & kategori tersebut sudah ada.");
    return err("Gagal mengubah anggaran.");
  }

  await recheckAlerts(supabase, id);
  revalidateAll();
  return { ok: true, message: "Anggaran diperbarui." };
}

export async function deleteBudget(id: string): Promise<ActionResult> {
  const supabase = createClient();
  const { error } = await supabase.from("budgets").delete().eq("id", id);
  if (error) return err("Gagal menghapus anggaran.");

  revalidateAll();
  return { ok: true, message: "Anggaran dihapus." };
}

/** FR-6.6 — tandai satu notifikasi sudah dibaca */
export async function markNotificationRead(id: string): Promise<ActionResult> {
  const supabase = createClient();
  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", id);
  if (error) return err("Gagal menandai notifikasi.");

  revalidateAll();
  return { ok: true };
}

/** FR-6.6 — tandai semua notifikasi sudah dibaca */
export async function markAllNotificationsRead(): Promise<ActionResult> {
  const supabase = createClient();
  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("is_read", false);
  if (error) return err("Gagal menandai notifikasi.");

  revalidateAll();
  return { ok: true, message: "Semua notifikasi ditandai sudah dibaca." };
}

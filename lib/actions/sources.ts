"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { sourceSchema, type SourceValues } from "@/lib/validators";
import type { ActionResult } from "@/lib/types";

function err(message: string, code?: string): ActionResult {
  return { ok: false, error: message, code };
}

function revalidateAll() {
  revalidatePath("/", "layout");
}

/** FR-2.1 — tambah sumber dana */
export async function createSource(values: SourceValues): Promise<ActionResult> {
  const parsed = sourceSchema.safeParse(values);
  if (!parsed.success) return err(parsed.error.errors[0].message);

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return err("Sesi berakhir. Silakan login lagi.");

  const { error } = await supabase.from("sources").insert({
    user_id: user.id,
    name: parsed.data.name,
    type: parsed.data.type,
    initial_balance: parsed.data.initial_balance,
  });

  if (error) {
    if (error.code === "23505") return err("Nama sumber dana sudah dipakai.");
    return err("Gagal menyimpan sumber dana.");
  }

  revalidateAll();
  return { ok: true, message: "Sumber dana ditambahkan." };
}

/** FR-2.2 — ubah nama, tipe, saldo awal */
export async function updateSource(
  id: string,
  values: SourceValues
): Promise<ActionResult> {
  const parsed = sourceSchema.safeParse(values);
  if (!parsed.success) return err(parsed.error.errors[0].message);

  const supabase = createClient();
  const { error } = await supabase
    .from("sources")
    .update({
      name: parsed.data.name,
      type: parsed.data.type,
      initial_balance: parsed.data.initial_balance,
    })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") return err("Nama sumber dana sudah dipakai.");
    return err("Gagal mengubah sumber dana.");
  }

  revalidateAll();
  return { ok: true, message: "Sumber dana diperbarui." };
}

/**
 * Sumber dengan transaksi atau setoran tabungan tidak boleh dihapus permanen (FK restrict);
 * hanya dinonaktifkan. Sumber tanpa riwayat boleh dihapus.
 */
export async function deleteSource(id: string): Promise<ActionResult> {
  const supabase = createClient();

  const [{ count: txCount }, { count: contribCount }] = await Promise.all([
    supabase
      .from("transactions")
      .select("*", { count: "exact", head: true })
      .eq("source_id", id),
    supabase
      .from("savings_contributions")
      .select("*", { count: "exact", head: true })
      .eq("source_id", id),
  ]);

  if ((txCount ?? 0) > 0) {
    return err(
      `Sumber dana ini masih digunakan oleh ${txCount} transaksi dan tidak bisa dihapus. Nonaktifkan saja agar riwayat tetap utuh.`,
      "HAS_TRANSACTIONS"
    );
  }

  if ((contribCount ?? 0) > 0) {
    return err(
      `Sumber dana ini masih digunakan oleh ${contribCount} catatan tabungan dan tidak bisa dihapus. Nonaktifkan saja agar riwayat tetap utuh.`,
      "HAS_CONTRIBUTIONS"
    );
  }

  const { error } = await supabase.from("sources").delete().eq("id", id);
  if (error) return err("Gagal menghapus sumber dana.");

  revalidateAll();
  return { ok: true, message: "Sumber dana dihapus." };
}

/**
 * FR-2.2 — nonaktifkan/aktifkan. Sumber dengan transaksi tidak boleh dihapus
 * permanen (FK on delete restrict), hanya dinonaktifkan.
 */
export async function setSourceActive(id: string, active: boolean): Promise<ActionResult> {
  const supabase = createClient();
  const { error } = await supabase.from("sources").update({ is_active: active }).eq("id", id);
  if (error) return err("Gagal mengubah status sumber dana.");

  revalidateAll();
  return { ok: true, message: active ? "Sumber dana diaktifkan." : "Sumber dana dinonaktifkan." };
}

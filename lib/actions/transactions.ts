"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { transactionSchema, type TransactionValues } from "@/lib/validators";
import { formatRupiah } from "@/lib/format";
import { syncSystemGoalTargets } from "@/lib/goals";
import type { ActionResult, SourceBalance } from "@/lib/types";

function err(message: string, code?: string): ActionResult {
  return { ok: false, error: message, code };
}

function revalidateAll() {
  revalidatePath("/", "layout");
}

async function getBalance(
  supabase: ReturnType<typeof createClient>,
  sourceId: string
): Promise<number | null> {
  const { data } = await supabase
    .from("v_source_balances")
    .select("balance")
    .eq("id", sourceId)
    .single();
  return data ? Number((data as SourceBalance).balance) : null;
}

/**
 * FR-4.3 — pengeluaran tidak boleh membuat saldo sumber dana negatif.
 * Mengembalikan warning bila perlu konfirmasi pengguna; setelah dikonfirmasi
 * pemanggil mengulang dengan confirmNegative = true.
 */
async function guardExpenseBalance(
  supabase: ReturnType<typeof createClient>,
  sourceId: string,
  amount: number,
  confirmNegative: boolean | undefined
): Promise<{ blocking?: ActionResult; sourceName?: string }> {
  const { data: src } = await supabase
    .from("sources")
    .select("name")
    .eq("id", sourceId)
    .single();
  const balance = await getBalance(supabase, sourceId);
  if (balance === null) return {};

  const after = balance - amount;
  if (after < 0 && !confirmNegative) {
    return {
      blocking: {
        ok: false,
        code: "NEGATIVE_BALANCE",
        warning: `Saldo ${src?.name ?? "sumber dana"} saat ini ${formatRupiah(
          balance
        )} — pengeluaran ini akan membuatnya menjadi ${formatRupiah(
          after
        )}. Tetap simpan transaksi?`,
      },
      sourceName: src?.name,
    };
  }
  return {};
}

/** FR-3.1 / FR-4.1 — catat pemasukan atau pengeluaran */
export async function createTransaction(
  values: TransactionValues,
  options?: { confirmNegative?: boolean }
): Promise<ActionResult> {
  const parsed = transactionSchema.safeParse(values);
  if (!parsed.success) return err(parsed.error.errors[0].message);
  const data = parsed.data;

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return err("Sesi berakhir. Silakan login lagi.");

  if (data.type === "expense") {
    const { blocking } = await guardExpenseBalance(
      supabase,
      data.source_id,
      data.amount,
      options?.confirmNegative
    );
    if (blocking) return blocking;
  }

  const { error } = await supabase.from("transactions").insert({
    user_id: user.id,
    source_id: data.source_id,
    category_id: data.category_id,
    type: data.type,
    amount: data.amount,
    note: data.note || null,
    transaction_at: data.transaction_at,
  });
  if (error) return err("Gagal menyimpan transaksi.");

  // FR-7.3: nominal target sistem mengikuti pemasukan
  if (data.type === "income") await syncSystemGoalTargets(supabase, user.id);

  revalidateAll();
  return {
    ok: true,
    message: data.type === "income" ? "Pemasukan ditambahkan." : "Pengeluaran ditambahkan.",
  };
}

/** FR-3.3 / FR-4.2 — ubah transaksi (trigger DB mengecek ulang notifikasi anggaran) */
export async function updateTransaction(
  id: string,
  values: TransactionValues,
  options?: { confirmNegative?: boolean }
): Promise<ActionResult> {
  const parsed = transactionSchema.safeParse(values);
  if (!parsed.success) return err(parsed.error.errors[0].message);
  const data = parsed.data;

  const supabase = createClient();

  const { data: old } = await supabase
    .from("transactions")
    .select("amount, type, source_id")
    .eq("id", id)
    .single();
  if (!old) return err("Transaksi tidak ditemukan.");

  if (data.type === "expense") {
    // Saldo sumber baru = saldo saat ini (+ old.amount bila sumbernya sama)
    const balance = await getBalance(supabase, data.source_id);
    if (balance !== null) {
      const effective =
        old.source_id === data.source_id && old.type === "expense"
          ? balance + Number(old.amount)
          : balance;
      const after = effective - data.amount;
      if (after < 0 && !options?.confirmNegative) {
        const { data: src } = await supabase
          .from("sources")
          .select("name")
          .eq("id", data.source_id)
          .single();
        return {
          ok: false,
          code: "NEGATIVE_BALANCE",
          warning: `Saldo ${src?.name ?? "sumber dana"} setelah perubahan menjadi ${formatRupiah(
            after
          )}. Tetap simpan perubahan?`,
        };
      }
    }
  }

  const { error } = await supabase
    .from("transactions")
    .update({
      source_id: data.source_id,
      category_id: data.category_id,
      type: data.type,
      amount: data.amount,
      note: data.note || null,
      transaction_at: data.transaction_at,
    })
    .eq("id", id);
  if (error) return err("Gagal mengubah transaksi.");

  // FR-7.3: nominal target sistem mengikuti pemasukan
  if (data.type === "income" || old.type === "income") {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) await syncSystemGoalTargets(supabase, user.id);
  }

  revalidateAll();
  return { ok: true, message: "Transaksi diperbarui." };
}

/** FR-3.3 / FR-4.2 — hapus transaksi */
export async function deleteTransaction(id: string): Promise<ActionResult> {
  const supabase = createClient();
  const { data: old } = await supabase
    .from("transactions")
    .select("type")
    .eq("id", id)
    .single();

  const { error } = await supabase.from("transactions").delete().eq("id", id);
  if (error) return err("Gagal menghapus transaksi.");

  if (old?.type === "income") {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) await syncSystemGoalTargets(supabase, user.id);
  }

  revalidateAll();
  return { ok: true, message: "Transaksi dihapus." };
}

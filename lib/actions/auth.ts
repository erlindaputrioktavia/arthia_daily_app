"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  loginSchema,
  profileSchema,
  registerSchema,
  type LoginValues,
  type ProfileValues,
  type RegisterValues,
} from "@/lib/validators";
import { syncSystemGoalTargets } from "@/lib/goals";
import type { ActionResult } from "@/lib/types";

function err(message: string, code?: string): ActionResult {
  return { ok: false, error: message, code };
}

/** FR-1.1 — login email + password */
export async function login(values: LoginValues): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) return err(parsed.error.errors[0].message);

  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    return err(
      error.message === "Invalid login credentials"
        ? "Email atau password salah."
        : "Gagal login. Coba lagi.",
      error.code
    );
  }

  revalidatePath("/", "layout");
  return { ok: true, message: "Berhasil login." };
}

/** FR-1.1, FR-1.3 — registrasi; trigger DB membuat profiles, sources, savings_goals */
export async function register(values: RegisterValues): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) return err(parsed.error.errors[0].message);

  const supabase = createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { full_name: parsed.data.full_name } },
  });

  if (error) return err("Gagal mendaftar. Coba lagi.");

  revalidatePath("/", "layout");
  if (data.session) return { ok: true, message: "Pendaftaran berhasil." };
  return {
    ok: true,
    message: "Pendaftaran berhasil. Cek email kamu untuk konfirmasi, lalu login.",
  };
}

/** FR-1.4 — logout */
export async function logout(): Promise<void> {
  const supabase = createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

/** /profil — nama & pengali dana darurat (FR-8.2) */
export async function updateProfile(values: ProfileValues): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return err(parsed.error.errors[0].message);

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return err("Sesi berakhir. Silakan login lagi.");

  const { error } = await supabase
    .from("profiles")
    .update({ full_name: parsed.data.full_name, emergency_months: parsed.data.emergency_months })
    .eq("id", user.id);
  if (error) return err("Gagal menyimpan profil.");

  // FR-7.3: pengali dana darurat berubah → target sistem ikut menyesuaikan
  await syncSystemGoalTargets(supabase, user.id);

  revalidatePath("/profil");
  revalidatePath("/");
  return { ok: true, message: "Profil tersimpan." };
}

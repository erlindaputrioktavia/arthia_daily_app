import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/data";
import { ProfileForm } from "@/components/ProfileForm";

export const metadata: Metadata = { title: "Profil" };

export default async function ProfilPage() {
  const supabase = createClient();
  const user = await requireUser(supabase);

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profil</h1>
        <p className="text-sm text-muted-foreground">
          Kelola nama, pengali dana darurat, dan sesi akunmu.
        </p>
      </div>

      <ProfileForm
        fullName={profile?.full_name ?? ""}
        emergencyMonths={profile?.emergency_months ?? 6}
        email={user.email ?? ""}
      />
    </div>
  );
}

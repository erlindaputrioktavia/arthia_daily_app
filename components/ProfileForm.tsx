"use client";

import { useState, useTransition } from "react";
import { Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";
import { logout, updateProfile } from "@/lib/actions/auth";
import { profileSchema, type ProfileValues } from "@/lib/validators";
import { useZodForm } from "@/lib/useZodForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function ProfileForm({
  fullName,
  emergencyMonths,
  email,
}: {
  fullName: string;
  emergencyMonths: number;
  email: string;
}) {
  const [pending, startTransition] = useTransition();
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useZodForm(profileSchema, {
    defaultValues: {
      full_name: fullName,
      emergency_months: emergencyMonths,
    },
  });

  const onSubmit = (values: ProfileValues) => {
    setSaving(true);
    startTransition(async () => {
      const res = await updateProfile(values);
      if (res.ok) toast.success(res.message);
      else toast.error(res.error || "Gagal menyimpan profil.");
      setSaving(false);
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Profil Saya</CardTitle>
          <CardDescription>
            Masuk sebagai <span className="font-medium text-foreground">{email}</span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit((v) => onSubmit(v as unknown as ProfileValues))} className="max-w-md space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="profile-name">Nama Lengkap</Label>
              <Input id="profile-name" {...register("full_name")} placeholder="Nama kamu" />
              {errors.full_name && (
                <p className="text-xs text-destructive">{errors.full_name.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Pengali Dana Darurat</Label>
              <Select
                value={String(watch("emergency_months"))}
                onValueChange={(v) =>
                  setValue("emergency_months", Number(v), { shouldValidate: true })
                }
              >
                <SelectTrigger aria-label="Pengali dana darurat">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[3, 4, 5, 6].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n}× pemasukan bulanan
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Target dana darurat = pengali × pemasukan bulanan (FR-8.2), default 6×.
              </p>
              {errors.emergency_months && (
                <p className="text-xs text-destructive">
                  {String(errors.emergency_months.message)}
                </p>
              )}
            </div>

            <Button type="submit" disabled={pending || saving}>
              {(pending || saving) && <Loader2 className="h-4 w-4 animate-spin" />}
              Simpan Perubahan
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Keluar</CardTitle>
          <CardDescription>Akhiri sesi di perangkat ini (FR-1.4).</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="destructive"
            onClick={() => startTransition(() => logout())}
            disabled={pending}
          >
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
            Keluar dari Akun
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

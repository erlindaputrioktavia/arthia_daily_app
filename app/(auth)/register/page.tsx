"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ArrowRight, CheckCircle2, Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react";
import { register as registerUser } from "@/lib/actions/auth";
import { registerSchema, type RegisterValues } from "@/lib/validators";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function RegisterPage() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmMessage, setConfirmMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  const onSubmit = (values: RegisterValues) => {
    setServerError(null);
    startTransition(async () => {
      const res = await registerUser(values);
      if (res.ok) {
        const needsEmailConfirm = res.message?.toLowerCase().includes("konfirmasi");
        toast.success(res.message ?? "Pendaftaran berhasil.");
        if (needsEmailConfirm) {
          // Jangan redirect ke "/" bila user belum mendapat sesi (menghindari pantulan ke /login)
          setConfirmMessage(res.message ?? "Cek email kamu untuk konfirmasi, lalu login.");
        } else {
          router.push("/");
          router.refresh();
        }
      } else {
        setServerError(res.error ?? "Gagal mendaftar.");
      }
    });
  };

  if (confirmMessage) {
    return (
      <div className="mx-auto w-full max-w-sm space-y-5 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-pastel-mint text-success">
          <CheckCircle2 className="h-7 w-7" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Cek Email Kamu</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{confirmMessage}</p>
        </div>
        <Button asChild size="lg" className="w-full rounded-2xl">
          <Link href="/login">
            Kembali ke Halaman Masuk <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
          Buat Akun Baru
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Mulai catat keuangan harianmu bersama Arthia Daily
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5" noValidate>
        {serverError && (
          <p
            role="alert"
            className="rounded-xl border border-destructive/25 bg-pastel-pink/60 px-3.5 py-2.5 text-sm font-medium text-destructive dark:bg-destructive/15"
          >
            {serverError}
          </p>
        )}

        <div className="space-y-1">
          <Label htmlFor="full_name" className="sr-only">
            Nama Lengkap
          </Label>
          <div className="relative">
            <User
              className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              id="full_name"
              placeholder="Nama lengkap"
              autoComplete="name"
              className="h-11 rounded-2xl bg-background/70 pl-10 pr-4"
              {...register("full_name")}
            />
          </div>
          {errors.full_name && (
            <p className="pl-1 text-xs text-destructive">{errors.full_name.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor="email" className="sr-only">
            Email
          </Label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              id="email"
              type="email"
              placeholder="Email"
              autoComplete="email"
              className="h-11 rounded-2xl bg-background/70 pl-10 pr-4"
              {...register("email")}
            />
          </div>
          {errors.email && (
            <p className="pl-1 text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor="password" className="sr-only">
            Password
          </Label>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Password (minimal 8 karakter)"
              autoComplete="new-password"
              className="h-11 rounded-2xl bg-background/70 pl-10 pr-11"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
            </button>
          </div>
          {errors.password && (
            <p className="pl-1 text-xs text-destructive">{errors.password.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor="confirm" className="sr-only">
            Ulangi Password
          </Label>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              id="confirm"
              type={showConfirm ? "text" : "password"}
              placeholder="Ulangi password"
              autoComplete="new-password"
              className="h-11 rounded-2xl bg-background/70 pl-10 pr-11"
              {...register("confirm")}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              aria-label={showConfirm ? "Sembunyikan konfirmasi password" : "Lihat konfirmasi password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {showConfirm ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
            </button>
          </div>
          {errors.confirm && (
            <p className="pl-1 text-xs text-destructive">{errors.confirm.message}</p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          className="mt-2 h-11 w-full rounded-2xl bg-gradient-to-r from-[#8F7CE2] via-[#7F6AD8] to-[#9884E8] text-white shadow-soft transition-all hover:opacity-95 hover:shadow-soft-lg"
          disabled={pending}
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              Daftar <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>

        <p className="rounded-xl bg-muted/60 px-3 py-2 text-center text-[11px] leading-relaxed text-muted-foreground">
          Akun baru otomatis mendapat 2 sumber dana awal serta target dana darurat &amp; tabungan.
        </p>

        <p className="pt-1 text-center text-sm text-muted-foreground">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Masuk di sini
          </Link>
        </p>
      </form>
    </div>
  );
}

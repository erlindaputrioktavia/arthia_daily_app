"use client";

import { Suspense, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { login } from "@/lib/actions/auth";
import { loginSchema, type LoginValues } from "@/lib/validators";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/";
  const [pending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = (values: LoginValues) => {
    setServerError(null);
    startTransition(async () => {
      const res = await login(values);
      if (res.ok) {
        toast.success(res.message ?? "Berhasil login.");
        router.push(next);
        router.refresh();
      } else {
        setServerError(res.error ?? "Gagal login.");
      }
    });
  };

  return (
    <div className="mx-auto w-full max-w-sm">
      <div className="mb-7 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
          Selamat Datang!
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Masuk ke akun Arthia Daily untuk melanjutkan perjalanan finansialmu
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {serverError && (
          <p
            role="alert"
            className="rounded-xl border border-destructive/25 bg-pastel-pink/60 px-3.5 py-2.5 text-sm font-medium text-destructive dark:bg-destructive/15"
          >
            {serverError}
          </p>
        )}

        <div className="space-y-1.5">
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

        <div className="space-y-1.5">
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
              placeholder="Password"
              autoComplete="current-password"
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
              Masuk <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>

        <p className="pt-3 text-center text-sm text-muted-foreground">
          Belum punya akun?{" "}
          <Link href="/register" className="font-semibold text-primary hover:underline">
            Daftar di sini
          </Link>
        </p>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, Plus, Target, Wallet } from "lucide-react";
import { TransactionForm } from "@/components/TransactionForm";
import type { Category, Source } from "@/lib/types";

interface DashboardQuickActionsProps {
  sources: Source[];
  categories: Category[];
}

/**
 * Tombol aksi cepat Dashboard yang membuka form asli (TransactionForm)
 * untuk menambah pemasukan & pengeluaran tanpa meninggalkan halaman.
 */
export function DashboardQuickActions({ sources, categories }: DashboardQuickActionsProps) {
  const [openType, setOpenType] = useState<"income" | "expense" | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setOpenType("income")}
          className="group flex items-center gap-3 rounded-2xl bg-[hsl(var(--surface-lavender))] p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft dark:bg-secondary/70"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/85 text-primary shadow-sm transition-transform group-hover:scale-105 dark:bg-primary/20">
            <Plus className="h-5 w-5" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-foreground">Tambah</span>
            <span className="block text-xs font-medium text-muted-foreground">Pemasukan</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => setOpenType("expense")}
          className="group flex items-center gap-3 rounded-2xl bg-[hsl(var(--surface-pink))] p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft dark:bg-danger/15"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/85 text-danger shadow-sm transition-transform group-hover:scale-105 dark:bg-danger/20">
            <ArrowUpRight className="h-5 w-5" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-foreground">Tambah</span>
            <span className="block text-xs font-medium text-muted-foreground">Pengeluaran</span>
          </span>
        </button>
      </div>

      {/* Pintasan sekunder fungsional */}
      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          href="/tabungan"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[hsl(var(--surface-mint))] px-3 py-2 text-xs font-semibold text-foreground/85 transition-opacity hover:opacity-85 dark:bg-success/15 dark:text-foreground"
        >
          <Target className="h-3.5 w-3.5 text-success" />
          Setor Tabungan
        </Link>
        <Link
          href="/sumber-dana"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[hsl(var(--surface-blue))] px-3 py-2 text-xs font-semibold text-foreground/85 transition-opacity hover:opacity-85 dark:bg-info/15 dark:text-foreground"
        >
          <Wallet className="h-3.5 w-3.5 text-info" />
          Sumber Dana
        </Link>
        <Link
          href="/pemasukan"
          className="inline-flex items-center gap-1.5 rounded-xl bg-muted/80 px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ArrowDownLeft className="h-3.5 w-3.5" />
          Riwayat
        </Link>
      </div>

      {/* Form asli CRUD transaksi */}
      <TransactionForm
        type="income"
        open={openType === "income"}
        onOpenChange={(o) => !o && setOpenType(null)}
        sources={sources}
        categories={categories}
      />
      <TransactionForm
        type="expense"
        open={openType === "expense"}
        onOpenChange={(o) => !o && setOpenType(null)}
        sources={sources}
        categories={categories}
      />
    </>
  );
}

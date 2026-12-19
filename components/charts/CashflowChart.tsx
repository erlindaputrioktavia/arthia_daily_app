"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatRupiah } from "@/lib/format";
import type { MonthlyCashflow } from "@/lib/types";

const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

/**
 * FR-8.7 — bar chart arus kas 12 bulan dalam satu tahun,
 * dua batang per bulan (pemasukan, pengeluaran), dengan pemilih tahun.
 */
export function CashflowChart({ data, year }: { data: MonthlyCashflow[]; year: number }) {
  const rows = data.map((d) => ({
    name: MONTH_LABELS[d.month - 1] ?? String(d.month),
    pemasukan: Number(d.income),
    pengeluaran: Number(d.expense),
  }));

  const totalIn = rows.reduce((s, r) => s + r.pemasukan, 0);
  const totalOut = rows.reduce((s, r) => s + r.pengeluaran, 0);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3 text-sm">
        <span className="rounded-md bg-success/10 px-3 py-1 font-medium text-success">
          Total pemasukan {formatRupiah(totalIn)}
        </span>
        <span className="rounded-md bg-danger/10 px-3 py-1 font-medium text-danger">
          Total pengeluaran {formatRupiah(totalOut)}
        </span>
      </div>

      <div className="h-72 w-full" role="img" aria-label={`Grafik arus kas tahun ${year}`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
            <YAxis
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={70}
              tickFormatter={(v: number) =>
                v >= 1_000_000 ? `${v / 1_000_000} jt` : `${v / 1_000} rb`
              }
            />
            <Tooltip
              formatter={(value: number, name) => [formatRupiah(Number(value)), name]}
              contentStyle={{ borderRadius: 8, fontSize: 13 }}
            />
            <Legend wrapperStyle={{ fontSize: 13 }} />
            <Bar dataKey="pemasukan" name="Pemasukan" fill="#16a34a" radius={[3, 3, 0, 0]} />
            <Bar dataKey="pengeluaran" name="Pengeluaran" fill="#dc2626" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Ringkasan angka agar grafik tetap terbaca (aksesibilitas PRD §6) */}
      <details className="text-sm text-muted-foreground">
        <summary className="cursor-pointer font-medium">Lihat angka per bulan</summary>
        <div className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3 lg:grid-cols-4">
          {rows.map((r) => (
            <p key={r.name} className="flex justify-between gap-2 tabular-nums">
              <span>{r.name}</span>
              <span className="text-success">+{formatRupiah(r.pemasukan)}</span>
              <span className="text-danger">−{formatRupiah(r.pengeluaran)}</span>
            </p>
          ))}
        </div>
      </details>
    </div>
  );
}

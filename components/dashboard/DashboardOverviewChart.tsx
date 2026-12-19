"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CoinsIllustration } from "@/components/brand/FinanceIllustrations";

export interface OverviewPoint {
  label: string;
  pemasukan: number;
  pengeluaran: number;
}

interface DashboardOverviewChartProps {
  monthlyData: OverviewPoint[];
  yearlyData: OverviewPoint[];
  monthLabel: string;
  year: number;
}

function formatAxisCompact(v: number): string {
  if (v === 0) return "0";
  if (v >= 1_000_000) {
    const val = v / 1_000_000;
    return `${Number.isInteger(val) ? val : val.toFixed(1).replace(".", ",")} jt`;
  }
  if (v >= 1_000) {
    return `${Math.round(v / 1_000)} rb`;
  }
  return String(v);
}

/**
 * Grafik Ringkasan Keuangan (Financial Overview) bergaya area lembut pastel.
 * Pilihan periode menggunakan data asli: harian bulan ini vs bulanan tahun ini.
 */
export function DashboardOverviewChart({
  monthlyData,
  yearlyData,
  monthLabel,
  year,
}: DashboardOverviewChartProps) {
  const [period, setPeriod] = useState<"month" | "year">("month");

  const data = period === "month" ? monthlyData : yearlyData;
  const hasAnyValue = data.some((d) => d.pemasukan > 0 || d.pengeluaran > 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Legend dot pastel seperti referensi */}
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#9B87E8]" aria-hidden />
            Pemasukan
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F3A8C3]" aria-hidden />
            Pengeluaran
          </span>
        </div>

        {/* Pilihan periode */}
        <div className="inline-flex rounded-xl bg-muted/80 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setPeriod("month")}
            className={cn(
              "rounded-lg px-3 py-1 font-medium transition-all",
              period === "month"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
            aria-pressed={period === "month"}
          >
            Bulan Ini
          </button>
          <button
            type="button"
            onClick={() => setPeriod("year")}
            className={cn(
              "rounded-lg px-3 py-1 font-medium transition-all",
              period === "year"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
            aria-pressed={period === "year"}
          >
            Tahun {year}
          </button>
        </div>
      </div>

      {!hasAnyValue ? (
        <div className="flex h-60 flex-col items-center justify-center rounded-2xl bg-muted/35 px-4 text-center">
          <CoinsIllustration className="mb-2 max-w-[116px]" />
          <p className="text-sm font-medium text-foreground">
            Belum ada arus kas di {period === "month" ? monthLabel : `tahun ${year}`}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Catat pemasukan atau pengeluaran pertamamu lewat tombol Quick Action.
          </p>
        </div>
      ) : (
        <div
          className="h-60 w-full"
          role="img"
          aria-label={`Grafik pemasukan dan pengeluaran ${period === "month" ? monthLabel : `tahun ${year}`}`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 8, left: -6, bottom: 0 }}>
              <defs>
                <linearGradient id="arthiaIncomeFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#B8C9FF" stopOpacity={0.55} />
                  <stop offset="95%" stopColor="#E4D8FF" stopOpacity={0.04} />
                </linearGradient>
                <linearGradient id="arthiaExpenseFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FFE1EB" stopOpacity={0.75} />
                  <stop offset="95%" stopColor="#FFE1EB" stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="4 4"
                vertical={false}
                stroke="hsl(var(--border))"
                opacity={0.7}
              />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                tickLine={false}
                axisLine={false}
                interval={period === "month" ? "preserveStartEnd" : 0}
                minTickGap={16}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                tickLine={false}
                axisLine={false}
                width={56}
                tickFormatter={formatAxisCompact}
              />
              <Tooltip
                formatter={(value: number, name: string) => [
                  formatRupiah(Number(value)),
                  name === "pemasukan" ? "Pemasukan" : "Pengeluaran",
                ]}
                labelFormatter={(lbl) =>
                  period === "month" ? `Tanggal ${lbl} · ${monthLabel}` : `${lbl} ${year}`
                }
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  borderColor: "hsl(var(--border))",
                  borderRadius: 14,
                  fontSize: 12,
                  boxShadow: "0 10px 28px -12px rgba(37,38,75,0.18)",
                }}
              />
              <Area
                type="monotone"
                dataKey="pemasukan"
                stroke="#8D79E0"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#arthiaIncomeFill)"
                activeDot={{ r: 5, fill: "#8D79E0", stroke: "#fff", strokeWidth: 2 }}
              />
              <Area
                type="monotone"
                dataKey="pengeluaran"
                stroke="#EC97B6"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#arthiaExpenseFill)"
                activeDot={{ r: 5, fill: "#EC97B6", stroke: "#fff", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

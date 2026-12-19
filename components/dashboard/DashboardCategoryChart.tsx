"use client";

import { useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ExpenseDistribution } from "@/lib/types";
import { CoinsIllustration } from "@/components/brand/FinanceIllustrations";

const PASTEL_PALETTE = [
  "#9BAEF5", // Soft Blue
  "#C9B5F5", // Lavender
  "#F8C3D5", // Soft Pink
  "#9EDAD3", // Soft Mint
  "#FBD7BD", // Soft Peach
  "#DDD0FF", // Light Purple
  "#B9D9FA", // Sky Blue
];

/**
 * Donut chart ringkas kategori pengeluaran bulan ini sesuai referensi visual.
 */
export function DashboardCategoryChart({ data }: { data: ExpenseDistribution[] }) {
  const [active, setActive] = useState(0);

  if (data.length === 0) {
    return (
      <div className="flex h-60 flex-col items-center justify-center rounded-2xl bg-muted/35 px-4 text-center">
        <CoinsIllustration className="mb-2 max-w-[104px]" />
        <p className="text-sm font-medium text-foreground">Belum ada pengeluaran</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Distribusi kategori akan tampil setelah ada catatan pengeluaran bulan ini.
        </p>
      </div>
    );
  }

  const rows = data.map((d, i) => ({
    name: d.category,
    value: Number(d.total),
    percentage: Number(d.percentage),
    color: PASTEL_PALETTE[i % PASTEL_PALETTE.length],
  }));

  const current = rows[active] ?? rows[0];

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center lg:flex-col xl:flex-row">
      <div className="relative h-44 w-44 shrink-0" role="img" aria-label="Distribusi pengeluaran per kategori">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              formatter={(value: number, _name, entry) => {
                const payload = entry?.payload as { name?: string; percentage?: number } | undefined;
                return [
                  `${formatRupiah(Number(value))} (${payload?.percentage ?? 0}%)`,
                  payload?.name ?? "",
                ];
              }}
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                borderColor: "hsl(var(--border))",
                borderRadius: 12,
                fontSize: 12,
              }}
            />
            <Pie
              data={rows}
              dataKey="value"
              nameKey="name"
              innerRadius={52}
              outerRadius={78}
              paddingAngle={3}
              stroke="none"
              onMouseEnter={(_, idx) => setActive(idx)}
              isAnimationActive={false}
            >
              {rows.map((r, i) => (
                <Cell
                  key={r.name}
                  fill={r.color}
                  opacity={i === active ? 1 : 0.82}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        {/* Label tengah donut */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
          <span className="text-lg font-bold leading-none tabular-nums text-foreground">
            {current.percentage}%
          </span>
          <span className="mt-1 max-w-[82px] truncate text-[10px] font-medium text-muted-foreground">
            {current.name}
          </span>
        </div>
      </div>

      <ul className="w-full min-w-0 flex-1 space-y-2">
        {rows.slice(0, 5).map((r, i) => (
          <li key={r.name}>
            <button
              type="button"
              onMouseEnter={() => setActive(i)}
              onClick={() => setActive(i)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-muted/60",
                i === active && "bg-muted/70"
              )}
              aria-pressed={i === active}
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: r.color }}
                aria-hidden
              />
              <span className="min-w-0 flex-1 truncate font-medium text-foreground">{r.name}</span>
              <span className="shrink-0 font-semibold tabular-nums text-foreground">
                {r.percentage}%
              </span>
            </button>
          </li>
        ))}
        {rows.length > 5 && (
          <li className="px-2.5 text-[11px] text-muted-foreground">
            +{rows.length - 5} kategori lainnya
          </li>
        )}
      </ul>
    </div>
  );
}

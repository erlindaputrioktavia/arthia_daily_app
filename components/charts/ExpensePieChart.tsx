"use client";

import { useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ExpenseDistribution } from "@/lib/types";

const PALETTE = [
  "#0f766e", "#16a34a", "#f59e0b", "#3b82f6",
  "#8b5cf6", "#ef4444", "#64748b", "#ec4899",
];

/**
 * FR-8.8 — pie chart distribusi pengeluaran per kategori,
 * nominal + persentase, kategori terbesar disorot.
 */
export function ExpensePieChart({ data }: { data: ExpenseDistribution[] }) {
  const [active, setActive] = useState(0);

  if (data.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        Belum ada pengeluaran pada bulan ini.
      </p>
    );
  }

  const rows = data.map((d, i) => ({
    name: d.category,
    value: Number(d.total),
    percentage: Number(d.percentage),
    color: PALETTE[i % PALETTE.length],
  }));

  const total = rows.reduce((s, r) => s + r.value, 0);
  const shown = rows[active] ?? rows[0];

  return (
    <div className="space-y-4">
      <div className="h-64 w-full" role="img" aria-label="Grafik distribusi pengeluaran per kategori">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              formatter={(value: number, _name, entry) => [
                `${formatRupiah(Number(value))} (${
                  (rows.find((r) => r.name === (entry?.payload as { name?: string })?.name) ??
                    rows[0]
                  ).percentage}%`,
                (entry?.payload as { name?: string })?.name ?? "",
              ]}
              contentStyle={{ borderRadius: 8, fontSize: 13 }}
            />
            <Pie
              data={rows}
              dataKey="value"
              nameKey="name"
              innerRadius={55}
              outerRadius={95}
              paddingAngle={2}
              onMouseEnter={(_, index) => setActive(index)}
              isAnimationActive={false}
            >
              {rows.map((r, i) => (
                <Cell
                  key={r.name}
                  fill={r.color}
                  stroke={i === active ? "#111827" : "#fff"}
                  strokeWidth={i === active ? 2 : 1}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-baseline justify-between rounded-md bg-muted/60 px-3 py-2 text-sm">
        <span className="font-medium">{shown.name}</span>
        <span className="tabular-nums">
          {formatRupiah(shown.value)} · <strong>{shown.percentage}%</strong>
        </span>
      </div>

      {/* Legenda teks + angka (aksesibilitas PRD §6) */}
      <ul className="space-y-1.5">
        {rows.map((r, i) => (
          <li key={r.name}>
            <button
              type="button"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              className={cn(
                "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-muted/60",
                i === active && "bg-muted font-medium"
              )}
              aria-pressed={i === active}
            >
              <span
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: r.color }}
                aria-hidden
              />
              <span className="min-w-0 flex-1 truncate">{r.name}</span>
              <span className="shrink-0 tabular-nums text-muted-foreground">
                {formatRupiah(r.value)}
              </span>
              <span
                className={cn(
                  "w-14 shrink-0 text-right font-semibold tabular-nums",
                  i === 0 && "text-primary"
                )}
              >
                {r.percentage}%
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        Total pengeluaran {formatRupiah(total)} · persentase dibulatkan (jumlah 100%).
      </p>
    </div>
  );
}

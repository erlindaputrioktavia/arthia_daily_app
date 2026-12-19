"use client";

import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GoalCards, type GoalRow } from "@/components/GoalCards";
import { GoalForm } from "@/components/GoalForm";
import { ContributionForm } from "@/components/ContributionForm";
import type { SavingsContribution, SavingsGoal, Source } from "@/lib/types";

export type ContributionRow = SavingsContribution & {
  goal: SavingsGoal | null;
  source: Source | null;
};

interface TabunganManagerProps {
  rows: GoalRow[];
  sources: Source[];
  contributions: ContributionRow[];
}

/** Halaman Tabungan: kartu target + form setoran/tarik + riwayat setoran. */
export function TabunganManager({ rows, sources, contributions }: TabunganManagerProps) {
  const [addingGoal, setAddingGoal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<GoalRow | null>(null);
  const [contribOpen, setContribOpen] = useState(false);
  const [contribGoal, setContribGoal] = useState<GoalRow | null>(null);

  const openContribute = (row: GoalRow | null) => {
    setContribGoal(row);
    setContribOpen(true);
  };

  return (
    <div className="space-y-6">
      <GoalCards
        rows={rows}
        onAdd={() => setAddingGoal(true)}
        onEdit={(row) => setEditingGoal(row)}
        onContribute={(row) => openContribute(row)}
      />

      {/* Riwayat setoran/penarikan */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Riwayat Setoran</CardTitle>
          <Button variant="outline" size="sm" onClick={() => openContribute(null)}>
            <ArrowDownLeft className="h-4 w-4" /> Setor / Tarik
          </Button>
        </CardHeader>
        <CardContent>
          {contributions.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Belum ada setoran. Mulai menabung dengan menekan tombol “Setor / Tarik”.
            </p>
          ) : (
            <ul className="divide-y">
              {contributions.map((c) => {
                const isDeposit = Number(c.amount) > 0;
                return (
                  <li key={c.id} className="flex items-center gap-3 py-3">
                    <span
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
                        isDeposit ? "bg-success/10 text-success" : "bg-warning/15 text-warning"
                      )}
                    >
                      {isDeposit ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {c.goal?.name ?? "Target"} · {isDeposit ? "Setoran" : "Penarikan"}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {c.source?.name ?? "—"} · {formatDateTime(c.contributed_at)}
                        {c.note ? ` · ${c.note}` : ""}
                      </p>
                    </div>
                    <p
                      className={cn(
                        "shrink-0 text-sm font-semibold tabular-nums",
                        isDeposit ? "text-success" : "text-warning"
                      )}
                    >
                      {isDeposit ? "+" : "−"}
                      {formatRupiah(Math.abs(Number(c.amount)))}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <GoalForm open={addingGoal} onOpenChange={setAddingGoal} />
      <GoalForm
        open={!!editingGoal}
        onOpenChange={(o) => !o && setEditingGoal(null)}
        initial={editingGoal}
      />
      <ContributionForm
        open={contribOpen}
        onOpenChange={setContribOpen}
        goals={rows}
        sources={sources}
        initialGoalId={contribGoal?.goal.id}
      />
    </div>
  );
}

"use client";

import { useState, useTransition } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { markAllNotificationsRead, markNotificationRead } from "@/lib/actions/budgets";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AlertLevel, AppNotification } from "@/lib/types";

const LEVEL_META: Record<AlertLevel, { label: string; variant: "info" | "warning" | "danger" }> =
  {
    info: { label: "Info", variant: "info" },
    warning: { label: "Peringatan", variant: "warning" },
    danger: { label: "Bahaya", variant: "danger" },
  };

export interface NotificationRow extends AppNotification {
  budget_month?: string | null;
  budget_category?: string | null;
}

/** FR-6.6 — riwayat notifikasi anggaran + penanda sudah dibaca. */
export function NotificationHistory({ items }: { items: NotificationRow[] }) {
  const [rows, setRows] = useState(items);
  const [pending, startTransition] = useTransition();

  const unread = rows.filter((n) => !n.is_read).length;

  const markAll = () => {
    startTransition(async () => {
      const res = await markAllNotificationsRead();
      if (res.ok) {
        setRows((prev) => prev.map((n) => ({ ...n, is_read: true })));
        toast.success(res.message);
      } else toast.error(res.error || "Gagal menandai notifikasi.");
    });
  };

  const markOne = (id: string) => {
    startTransition(async () => {
      const res = await markNotificationRead(id);
      if (res.ok) setRows((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    });
  };

  return (
    <div className="rounded-lg border bg-card">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Bell className="h-4 w-4" /> Riwayat Notifikasi
          {unread > 0 && (
            <Badge variant="destructive">{unread} baru</Badge>
          )}
        </h2>
        <Button variant="ghost" size="sm" onClick={markAll} disabled={pending || unread === 0}>
          <CheckCheck className="h-4 w-4" /> Tandai semua dibaca
        </Button>
      </div>

      {rows.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm text-muted-foreground">
          Belum ada notifikasi. Notifikasi muncul otomatis saat pengeluaran mendekati anggaran.
        </p>
      ) : (
        <ul className="divide-y">
          {rows.map((n) => (
            <li
              key={n.id}
              className={cn("flex items-start gap-3 px-4 py-3", !n.is_read && "bg-accent/40")}
            >
              <Badge variant={LEVEL_META[n.level].variant} className="mt-0.5 shrink-0">
                {LEVEL_META[n.level].label}
              </Badge>
              <div className="min-w-0 flex-1">
                <p className={cn("text-sm leading-snug", !n.is_read && "font-medium")}>
                  {n.message}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {formatDateTime(n.created_at)}
                  {n.budget_category ? ` · ${n.budget_category}` : " · Anggaran total"}
                  {n.is_read ? " · sudah dibaca" : ""}
                </p>
              </div>
              {!n.is_read && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="shrink-0"
                  onClick={() => markOne(n.id)}
                  disabled={pending}
                >
                  <CheckCheck className="h-4 w-4" /> Baca
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

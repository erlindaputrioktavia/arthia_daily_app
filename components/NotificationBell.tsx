"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Bell, Check, CheckCheck, Inbox } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { AlertLevel, AppNotification } from "@/lib/types";

const LEVEL_STYLES: Record<AlertLevel, string> = {
  info: "bg-info/10 text-info border-info/30",
  warning: "bg-warning/10 text-warning border-warning/30",
  danger: "bg-danger/10 text-danger border-danger/30",
};

/**
 * FR-6.4, FR-6.6 — lonceng notifikasi real-time (Supabase Realtime),
 * toast saat notifikasi anggaran masuk, penanda sudah dibaca.
 */
export function NotificationBell({ initialUnread }: { initialUnread: number }) {
  const [unread, setUnread] = useState(initialUnread);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const supabase = useMemo(() => createClient(), []);

  const loadLatest = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(15);
    if (data) setItems(data as AppNotification[]);
    setLoading(false);
  }, [supabase]);

  // Realtime: notifikasi dibuat trigger database saat pengeluaran melewati ambang
  useEffect(() => {
    // supabase.channel() mengembalikan channel lama bila topiknya sama masih terdaftar
    // (efek berjalan 2x di React StrictMode saat development). Channel lama sudah join,
    // sehingga .on() akan melempar error. Pakai topik cadangan bila itu terjadi.
    const base = "notifications-realtime";
    const taken = supabase
      .getChannels()
      .some((c) => c.topic === `realtime:${base}`);
    const topic = taken
      ? `${base}-${Math.random().toString(36).slice(2, 10)}`
      : base;

    const channel = supabase
      .channel(topic)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications" },
        (payload) => {
          const n = payload.new as AppNotification;
          setUnread((u) => u + 1);
          setItems((prev) => [n, ...prev].slice(0, 15));
          if (n.level === "warning") toast.warning(n.message);
          else if (n.level === "danger") toast.error(n.message);
          else toast.info(n.message);
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase]);

  useEffect(() => {
    if (open) void loadLatest();
  }, [open, loadLatest]);

  // Tutup panel saat klik di luar / tombol Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("[data-bell-panel]")) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const markAllRead = async () => {
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("is_read", false);
    if (!error) {
      setUnread(0);
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    }
  };

  const markRead = async (n: AppNotification) => {
    if (n.is_read) return;
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", n.id);
    if (!error) {
      setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, is_read: true } : x)));
      setUnread((u) => Math.max(0, u - 1));
    }
  };

  return (
    <div className="relative" data-bell-panel>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Notifikasi${unread > 0 ? `, ${unread} belum dibaca` : ""}`}
        className="relative"
        onClick={() => setOpen((o) => !o)}
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </Button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-lg border bg-popover text-popover-foreground shadow-lg">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <p className="text-sm font-semibold">Notifikasi Anggaran</p>
            {unread > 0 && (
              <button
                onClick={markAllRead}
                className="flex items-center gap-1 text-xs text-primary hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Tandai semua
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {loading && (
              <p className="px-4 py-6 text-center text-sm text-muted-foreground">Memuat…</p>
            )}
            {!loading && items.length === 0 && (
              <div className="flex flex-col items-center gap-2 px-4 py-8 text-center text-muted-foreground">
                <Inbox className="h-8 w-8" />
                <p className="text-sm">Belum ada notifikasi.</p>
              </div>
            )}
            {!loading &&
              items.map((n) => (
                <button
                  key={n.id}
                  onClick={() => markRead(n)}
                  className={cn(
                    "flex w-full items-start gap-3 border-b px-4 py-3 text-left last:border-0 hover:bg-muted/50",
                    !n.is_read && "bg-accent/40"
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border",
                      LEVEL_STYLES[n.level]
                    )}
                  >
                    {n.is_read ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Bell className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block text-sm leading-snug",
                        n.is_read ? "text-muted-foreground" : "font-medium text-foreground"
                      )}
                    >
                      {n.message}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {formatDateTime(n.created_at)}
                      {!n.is_read && " · baru"}
                    </span>
                  </span>
                </button>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

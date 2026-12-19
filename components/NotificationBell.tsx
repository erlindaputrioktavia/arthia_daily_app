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
  info: "bg-pastel-blue/50 text-info border-pastel-blue dark:bg-info/20 dark:border-info/30",
  warning: "bg-amber-100/90 text-warning border-amber-200 dark:bg-warning/20 dark:border-warning/30",
  danger: "bg-pastel-pink text-danger border-pastel-pink dark:bg-danger/20 dark:border-danger/30",
};

/**
 * Lonceng notifikasi anggaran real-time (Supabase Realtime),
 * toast saat notifikasi masuk, penanda sudah dibaca.
 */
export function NotificationBell({ initialUnread }: { initialUnread: number }) {
  const [unread, setUnread] = useState(initialUnread);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const supabase = useMemo(() => createClient(), []);

  // Sinkronkan badge saat server merevalidasi initialUnread (mis. dibaca dari /anggaran)
  useEffect(() => {
    setUnread(initialUnread);
  }, [initialUnread]);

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
        className="relative h-9 w-9 rounded-full text-foreground/80 hover:bg-accent hover:text-foreground"
        onClick={() => setOpen((o) => !o)}
      >
        <Bell className="h-[19px] w-[19px]" />
        {unread > 0 && (
          <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold leading-none text-destructive-foreground shadow-sm">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </Button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2.5 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border/80 bg-popover text-popover-foreground shadow-soft-lg">
          <div className="flex items-center justify-between border-b border-border/70 bg-muted/40 px-4 py-3">
            <p className="text-sm font-semibold text-foreground">Notifikasi Anggaran</p>
            {unread > 0 && (
              <button
                onClick={markAllRead}
                className="flex items-center gap-1 rounded-full bg-card px-2.5 py-1 text-xs font-medium text-primary shadow-sm transition-colors hover:bg-accent"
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
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary/70 text-primary">
                  <Inbox className="h-6 w-6" />
                </span>
                <p className="text-sm">Belum ada notifikasi.</p>
              </div>
            )}
            {!loading &&
              items.map((n) => (
                <button
                  key={n.id}
                  onClick={() => markRead(n)}
                  className={cn(
                    "flex w-full items-start gap-3 border-b border-border/60 px-4 py-3 text-left transition-colors last:border-0 hover:bg-muted/50",
                    !n.is_read && "bg-secondary/35 dark:bg-secondary/20"
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border",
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
                    <span className="mt-1 block text-xs text-muted-foreground">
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

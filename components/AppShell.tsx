"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, LogOut, Menu, Sparkles, User, X } from "lucide-react";
import { NAV_ITEMS } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { logout } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ArthiaLogo } from "@/components/brand/ArthiaLogo";
import { NotificationBell } from "@/components/NotificationBell";
import { ThemeToggle } from "@/components/ThemeToggle";

interface AppShellProps {
  children: ReactNode;
  user: { name: string; email: string };
  unread: number;
}

function NavLink({
  href,
  label,
  icon: Icon,
  active,
  onClick,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all duration-200",
        active
          ? "bg-gradient-to-r from-pastel-purple/90 via-pastel-blue/45 to-pastel-blue/25 font-semibold text-pastel-ink shadow-[0_4px_14px_-8px_rgba(116,95,207,0.45)] dark:from-primary/25 dark:via-primary/15 dark:to-transparent dark:text-foreground"
          : "font-medium text-muted-foreground hover:bg-muted/80 hover:text-foreground"
      )}
      aria-current={active ? "page" : undefined}
    >
      <span
        className={cn(
          "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors",
          active
            ? "bg-white/80 text-primary shadow-sm dark:bg-primary/20 dark:text-primary"
            : "text-muted-foreground group-hover:text-foreground"
        )}
      >
        <Icon className="h-[17px] w-[17px]" />
      </span>
      <span className="truncate">{label}</span>
    </Link>
  );
}

function SidebarQuoteCard() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-pastel-purple/65 via-pastel-blue/40 to-pastel-pink/40 p-4 dark:from-secondary/80 dark:via-card dark:to-secondary/50">
      <Sparkles
        className="pointer-events-none absolute -right-1 top-2 h-6 w-6 text-white/75 dark:text-primary/35"
        aria-hidden
      />
      <p className="relative text-xs leading-relaxed text-pastel-ink/85 dark:text-foreground/85">
        Kelola keuangan dengan lebih bijak bersama{" "}
        <span className="font-semibold text-pastel-ink dark:text-foreground">Arthia Daily</span>{" "}
        <Heart className="inline h-3 w-3 fill-pastel-pink text-primary" aria-hidden />
      </p>
    </div>
  );
}

export function AppShell({ children, user, unread }: AppShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const nav = (onClick?: () => void) => (
    <nav className="flex flex-col gap-1" aria-label="Navigasi utama">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.href}
          href={item.href}
          label={item.label}
          icon={item.icon}
          active={isActive(item.href, item.exact)}
          onClick={onClick}
        />
      ))}
    </nav>
  );

  const initial = user.name.charAt(0).toUpperCase() || "A";

  const profileMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="h-9 w-9 rounded-full bg-gradient-to-br from-pastel-lavender to-primary p-0 text-sm font-bold text-white shadow-soft transition-transform hover:scale-105 hover:opacity-95"
          aria-label="Menu profil"
        >
          {initial}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="py-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pastel-lavender to-primary text-sm font-bold text-white">
              {initial}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
              <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/profil" className="cursor-pointer">
            <User /> Profil
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
            void logout();
          }}
          className="cursor-pointer text-destructive focus:bg-pastel-pink/50 focus:text-destructive dark:focus:bg-destructive/20"
        >
          <LogOut /> Keluar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div className="min-h-screen">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border/70 bg-card/90 backdrop-blur-md lg:flex">
        <div className="flex flex-col items-center px-5 pb-4 pt-6">
          <Link href="/" className="transition-opacity hover:opacity-90">
            <ArthiaLogo size="md" stacked />
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-3.5 py-2">{nav()}</div>

        <div className="p-3.5">
          <SidebarQuoteCard />
        </div>
      </aside>

      {/* Header mobile */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-2 border-b border-border/60 bg-card/85 px-3.5 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Buka menu"
            className="h-9 w-9 rounded-xl"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <Link href="/" className="flex items-center">
            <ArthiaLogo size="sm" />
          </Link>
        </div>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <NotificationBell initialUnread={unread} />
          <div className="pl-1">{profileMenu}</div>
        </div>
      </header>

      {/* Drawer mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-[#25264B]/30 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col rounded-r-3xl bg-card shadow-soft-lg">
            <div className="flex items-center justify-between border-b border-border/60 px-4 py-4">
              <Link href="/" onClick={() => setMobileOpen(false)}>
                <ArthiaLogo size="sm" />
              </Link>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Tutup menu"
                className="h-9 w-9 rounded-xl"
                onClick={() => setMobileOpen(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-3.5">{nav(() => setMobileOpen(false))}</div>
            <div className="p-3.5">
              <SidebarQuoteCard />
            </div>
          </div>
        </div>
      )}

      {/* Konten utama */}
      <div className="lg:pl-64">
        {/* Bar atas desktop */}
        <div className="sticky top-0 z-30 hidden h-16 items-center justify-end gap-1.5 bg-background/70 px-6 backdrop-blur-md lg:flex">
          <ThemeToggle />
          <NotificationBell initialUnread={unread} />
          <div className="pl-1.5">{profileMenu}</div>
        </div>
        <main className="mx-auto w-full max-w-6xl px-4 pb-10 pt-5 sm:px-6 lg:pt-2">{children}</main>
      </div>
    </div>
  );
}

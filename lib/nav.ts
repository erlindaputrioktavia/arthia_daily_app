import {
  BarChart3,
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  Gauge,
  Target,
  LayoutDashboard,
  User,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

/** Menu utama aplikasi (Bahasa Indonesia, sesuai PRD §7). */
export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Ringkasan", icon: LayoutDashboard, exact: true },
  { href: "/pemasukan", label: "Pemasukan", icon: ArrowDownLeft },
  { href: "/pengeluaran", label: "Pengeluaran", icon: ArrowUpRight },
  { href: "/sumber-dana", label: "Sumber Dana", icon: Wallet },
  { href: "/anggaran", label: "Anggaran", icon: Gauge },
  { href: "/tabungan", label: "Tabungan", icon: Target },
  { href: "/analisis", label: "Analisis", icon: BarChart3 },
  { href: "/profil", label: "Profil", icon: User },
];

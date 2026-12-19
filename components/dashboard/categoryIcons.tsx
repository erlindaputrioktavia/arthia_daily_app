import {
  ArrowDownLeft,
  Briefcase,
  Car,
  HeartPulse,
  MoreHorizontal,
  ShoppingBag,
  Sparkles,
  Utensils,
  Wallet,
  type LucideIcon,
} from "lucide-react";

interface CategoryVisual {
  icon: LucideIcon;
  bgClass: string;
  textClass: string;
}

/** Pemetaan ikon kategori & warna lingkaran pastel yang konsisten untuk transaksi terbaru. */
export function getCategoryVisual(
  name: string | undefined | null,
  type: "income" | "expense"
): CategoryVisual {
  const key = (name ?? "").toLowerCase();

  if (key.includes("makan") || key.includes("minum")) {
    return {
      icon: Utensils,
      bgClass: "bg-pastel-pink/80 dark:bg-danger/20",
      textClass: "text-danger",
    };
  }
  if (key.includes("transport")) {
    return {
      icon: Car,
      bgClass: "bg-pastel-blue/65 dark:bg-info/20",
      textClass: "text-info",
    };
  }
  if (key.includes("kesehatan") || key.includes("sehat")) {
    return {
      icon: HeartPulse,
      bgClass: "bg-pastel-mint/90 dark:bg-success/20",
      textClass: "text-success",
    };
  }
  if (key.includes("kebutuhan") || key.includes("pribadi") || key.includes("belanja")) {
    return {
      icon: ShoppingBag,
      bgClass: "bg-pastel-purple/85 dark:bg-secondary",
      textClass: "text-primary",
    };
  }
  if (key.includes("uang saku") || key.includes("gaji")) {
    return {
      icon: Wallet,
      bgClass: "bg-pastel-mint/90 dark:bg-success/20",
      textClass: "text-success",
    };
  }
  if (key.includes("tambahan") || key.includes("freelance") || key.includes("penghasilan")) {
    return {
      icon: Briefcase,
      bgClass: "bg-pastel-blue/65 dark:bg-info/20",
      textClass: "text-info",
    };
  }
  if (key.includes("lain")) {
    return {
      icon: MoreHorizontal,
      bgClass: "bg-muted dark:bg-muted",
      textClass: "text-muted-foreground",
    };
  }

  return type === "income"
    ? {
        icon: ArrowDownLeft,
        bgClass: "bg-pastel-mint/90 dark:bg-success/20",
        textClass: "text-success",
      }
    : {
        icon: Sparkles,
        bgClass: "bg-pastel-pink/75 dark:bg-danger/20",
        textClass: "text-danger",
      };
}

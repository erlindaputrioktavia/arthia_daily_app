import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Persentase aman (0–100) dari terhadap batas. */
export const percentOf = (value: number, limit: number) =>
  limit > 0 ? Math.round((value / limit) * 1000) / 10 : 0;

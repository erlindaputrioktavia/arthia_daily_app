"use client";

import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";

/** Pemilih bulan (input type=month) yang langsung memperbarui query ?bulan=YYYY-MM */
export function MonthPicker({
  value,
  param = "bulan",
  basePath,
}: {
  value: string;
  param?: string;
  basePath: string;
}) {
  const router = useRouter();
  return (
    <Input
      type="month"
      aria-label="Pilih bulan"
      value={value}
      className="w-44"
      onChange={(e) => {
        const v = e.target.value;
        router.replace(v ? `${basePath}?${param}=${v}` : basePath);
      }}
    />
  );
}

"use client";

import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/** Pemilih tahun untuk grafik arus kas (?tahun=YYYY) */
export function YearPicker({ value }: { value: number }) {
  const router = useRouter();
  const years = Array.from({ length: 5 }, (_, i) => value + 1 - (4 - i));

  return (
    <Select
      value={String(value)}
      onValueChange={(v) => router.replace(`/analisis?tahun=${v}`)}
    >
      <SelectTrigger className="w-32" aria-label="Pilih tahun">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {years.map((y) => (
          <SelectItem key={y} value={String(y)}>
            {y}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

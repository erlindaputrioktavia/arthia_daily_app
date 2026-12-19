"use client";

import { formatDigits } from "@/lib/format";
import { Input, type InputProps } from "@/components/ui/input";

interface RupiahInputProps extends Omit<InputProps, "value" | "onChange" | "type"> {
  value?: string;
  onChange?: (formattedDigits: string) => void;
}

/**
 * Input nominal yang memformat otomatis saat mengetik
 * ("1000000" → "1.000.000") — sesuai aturan format uang PRD §5.
 */
export function RupiahInput({ value = "", onChange, className, ...props }: RupiahInputProps) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground">
        Rp
      </span>
      <Input
        {...props}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        className={`pl-9 text-right tabular-nums ${className ?? ""}`}
        value={value}
        onChange={(e) => onChange?.(formatDigits(e.target.value))}
        placeholder="0"
      />
    </div>
  );
}

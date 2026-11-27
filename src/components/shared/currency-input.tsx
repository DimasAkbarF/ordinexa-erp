"use client";

import type * as React from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface CurrencyInputProps extends Omit<React.ComponentProps<typeof Input>, "onChange" | "value" | "type"> {
  value: string;
  onValueChange: (decimalString: string) => void;
  currencyPrefix?: string;
}

/**
 * Input nominal uang ERP — menyimpan string desimal bersih (bukan float JS)
 * dengan font-mono tabular-nums rata kanan sesuai docs/style.md.
 */
export function CurrencyInput({
  value,
  onValueChange,
  currencyPrefix = "Rp",
  className,
  ...props
}: CurrencyInputProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.replace(/[^0-9.,]/g, "").replace(",", ".");
    const parts = cleaned.split(".");
    const normalized = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : cleaned;
    onValueChange(normalized);
  };

  return (
    <div className="relative flex items-center">
      <span className="pointer-events-none absolute left-3 text-xs font-medium text-muted-foreground">
        {currencyPrefix}
      </span>
      <Input
        type="text"
        inputMode="decimal"
        value={value}
        onChange={handleChange}
        className={cn("pl-9 text-right font-mono tabular-nums", className)}
        {...props}
      />
    </div>
  );
}

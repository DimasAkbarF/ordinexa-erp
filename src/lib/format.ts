import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { type MoneyInput, money } from "./decimal";

/**
 * Format nominal Rupiah Indonesia dengan presisi desimal tanpa float drift.
 * Contoh: formatIDR("12450000.5") -> "Rp 12.450.000,50"
 * Format negatif akuntansi (accounting=true): "(Rp 1.250.000,00)"
 */
export function formatIDR(
  value: MoneyInput,
  options?: { decimals?: number; accounting?: boolean },
): string {
  const decimals = options?.decimals ?? 2;
  const accounting = options?.accounting ?? false;
  const d = money(value);
  const isNeg = d.isNegative();
  const absStr = d.abs().toFixed(decimals);
  const [intPart, decPart] = absStr.split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const formatted = decimals > 0 && decPart !== undefined ? `Rp ${grouped},${decPart}` : `Rp ${grouped}`;

  if (isNeg) {
    return accounting ? `(${formatted})` : `-${formatted}`;
  }
  return formatted;
}

/** Format tanggal standar Indonesia: "28 Nov 2026" */
export function formatDateID(date: Date | string, pattern = "dd MMM yyyy"): string {
  const parsed = typeof date === "string" ? new Date(date) : date;
  return format(parsed, pattern, { locale: idLocale });
}

import Decimal from "decimal.js";

// Konfigurasi presisi standar finansial NEXORA ERP (docs/constraints.md)
Decimal.set({
  precision: 28,
  rounding: Decimal.ROUND_HALF_UP,
});

export type MoneyInput = Decimal.Value;

export function money(value: MoneyInput): Decimal {
  return new Decimal(value);
}

export function addMoney(a: MoneyInput, b: MoneyInput): Decimal {
  return money(a).plus(money(b));
}

export function subMoney(a: MoneyInput, b: MoneyInput): Decimal {
  return money(a).minus(money(b));
}

export function mulMoney(a: MoneyInput, b: MoneyInput): Decimal {
  return money(a).times(money(b));
}

export function divMoney(a: MoneyInput, b: MoneyInput): Decimal {
  const divisor = money(b);
  if (divisor.isZero()) {
    throw new Error("Division by zero in financial calculation.");
  }
  return money(a).dividedBy(divisor);
}

export function sumMoney(values: MoneyInput[]): Decimal {
  return values.reduce<Decimal>((acc, val) => acc.plus(money(val)), new Decimal(0));
}

/** Pembulatan standar uang 2 desimal (cocok dengan PostgreSQL NUMERIC(18,2)) */
export function toDbMoney(value: MoneyInput): string {
  return money(value).toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toFixed(2);
}

/** Pembulatan kuantitas / harga satuan / avg cost 4 desimal (NUMERIC(18,4)) */
export function toDbQty(value: MoneyInput): string {
  return money(value).toDecimalPlaces(4, Decimal.ROUND_HALF_UP).toFixed(4);
}

/** Validasi invarian Double-Entry: SUM(debit) === SUM(credit) */
export function isJournalBalanced(
  lines: Array<{ debit: MoneyInput; credit: MoneyInput }>,
): boolean {
  if (lines.length < 2) return false;
  const totalDebit = sumMoney(lines.map((l) => l.debit));
  const totalCredit = sumMoney(lines.map((l) => l.credit));
  return totalDebit.gt(0) && totalDebit.equals(totalCredit);
}

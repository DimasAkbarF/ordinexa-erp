import {
  addMoney,
  divMoney,
  isJournalBalanced,
  type MoneyInput,
  money,
  mulMoney,
  subMoney,
  sumMoney,
  toDbMoney,
} from "@/lib/decimal";

export type AccountingPeriodStatus = "OPEN" | "LOCKED" | "CLOSED";

export interface JournalLineDraft {
  coaCode: string;
  coaName: string;
  debit: MoneyInput;
  credit: MoneyInput;
  description?: string;
}

export interface ValidateJournalInput {
  periodStatus: AccountingPeriodStatus;
  lines: JournalLineDraft[];
}

export interface ValidatedJournalSummary {
  totalDebit: string;
  totalCredit: string;
  lineCount: number;
}

/**
 * Validasi inti Double-Entry & Period Lock sebelum jurnal diposting (docs/constraints.md).
 */
export function validateJournalForPosting(input: ValidateJournalInput): ValidatedJournalSummary {
  if (input.periodStatus !== "OPEN") {
    throw new Error("PERIOD_LOCKED");
  }
  if (input.lines.length < 2) {
    throw new Error("Jurnal wajib memiliki minimal 2 baris (Debit dan Kredit).");
  }

  for (const line of input.lines) {
    const d = money(line.debit);
    const c = money(line.credit);
    if (d.isNegative() || c.isNegative()) {
      throw new Error("Nominal debit dan kredit tidak boleh negatif.");
    }
    if (d.gt(0) && c.gt(0)) {
      throw new Error("Satu baris jurnal tidak boleh mengisi debit dan kredit sekaligus.");
    }
  }

  if (!isJournalBalanced(input.lines)) {
    throw new Error("UNBALANCED_JOURNAL");
  }

  return {
    totalDebit: toDbMoney(sumMoney(input.lines.map((l) => l.debit))),
    totalCredit: toDbMoney(sumMoney(input.lines.map((l) => l.credit))),
    lineCount: input.lines.length,
  };
}

/** Auto-Journal Builder untuk Sales Invoice (Kredit + PPN Keluaran) */
export function buildSalesInvoiceAutoJournal(params: {
  invoiceNo: string;
  dppAmount: MoneyInput;
  ppnAmount: MoneyInput;
}): JournalLineDraft[] {
  const total = addMoney(params.dppAmount, params.ppnAmount);
  const lines: JournalLineDraft[] = [
    {
      coaCode: "1-1200",
      coaName: "Piutang Usaha (AR)",
      debit: toDbMoney(total),
      credit: "0.00",
      description: `Piutang ${params.invoiceNo}`,
    },
    {
      coaCode: "4-1000",
      coaName: "Pendapatan Penjualan",
      debit: "0.00",
      credit: toDbMoney(params.dppAmount),
      description: `Pendapatan ${params.invoiceNo}`,
    },
  ];
  if (money(params.ppnAmount).gt(0)) {
    lines.push({
      coaCode: "2-1200",
      coaName: "PPN Keluaran",
      debit: "0.00",
      credit: toDbMoney(params.ppnAmount),
      description: `PPN Keluaran ${params.invoiceNo}`,
    });
  }
  return lines;
}

export interface DepreciationInput {
  acquisitionCost: MoneyInput;
  salvageValue: MoneyInput;
  usefulLifeMonths: number;
  accumulatedDepreciation: MoneyInput;
  method: "STRAIGHT_LINE" | "DECLINING_BALANCE";
}

export interface DepreciationResult {
  monthlyExpense: string;
  newAccumulated: string;
  bookValueAfter: string;
}

/**
 * Kalkulasi penyusutan aset tetap bulanan (Garis Lurus & Saldo Menurun Ganda).
 * Menjamin nilai buku tidak pernah turun di bawah nilai sisa (salvageValue).
 */
export function calculateMonthlyDepreciation(input: DepreciationInput): DepreciationResult {
  if (input.usefulLifeMonths <= 0) throw new Error("Umur manfaat aset harus > 0 bulan.");
  const cost = money(input.acquisitionCost);
  const salvage = money(input.salvageValue);
  const accum = money(input.accumulatedDepreciation);
  const bookValue = subMoney(cost, accum);
  const maxDepreciable = subMoney(bookValue, salvage);

  if (maxDepreciable.lte(0)) {
    return {
      monthlyExpense: "0.00",
      newAccumulated: toDbMoney(accum),
      bookValueAfter: toDbMoney(bookValue),
    };
  }

  let rawMonthly =
    input.method === "STRAIGHT_LINE"
      ? divMoney(subMoney(cost, salvage), input.usefulLifeMonths)
      : divMoney(mulMoney(bookValue, 2), input.usefulLifeMonths);

  if (rawMonthly.gt(maxDepreciable)) {
    rawMonthly = maxDepreciable;
  }

  const newAccum = addMoney(accum, rawMonthly);
  const bookAfter = subMoney(cost, newAccum);

  return {
    monthlyExpense: toDbMoney(rawMonthly),
    newAccumulated: toDbMoney(newAccum),
    bookValueAfter: toDbMoney(bookAfter),
  };
}

/** Verifikasi persamaan dasar Neraca: Aset === Liabilitas + Ekuitas */
export function isBalanceSheetBalanced(
  totalAssets: MoneyInput,
  totalLiabilities: MoneyInput,
  totalEquity: MoneyInput,
): boolean {
  return money(totalAssets).equals(addMoney(totalLiabilities, totalEquity));
}

export interface BudgetVarianceResult {
  varianceAmount: string;
  utilizationPct: string;
  isOverAlertThreshold: boolean;
  isOverBudget: boolean;
}

export function computeBudgetVariance(
  allocated: MoneyInput,
  actual: MoneyInput,
  alertThresholdPct: MoneyInput = 85,
): BudgetVarianceResult {
  const alloc = money(allocated);
  const act = money(actual);
  const variance = subMoney(alloc, act);
  const utilPct = alloc.gt(0) ? mulMoney(divMoney(act, alloc), 100) : money(0);
  return {
    varianceAmount: toDbMoney(variance),
    utilizationPct: utilPct.toFixed(2),
    isOverAlertThreshold: utilPct.gte(money(alertThresholdPct)),
    isOverBudget: act.gt(alloc),
  };
}

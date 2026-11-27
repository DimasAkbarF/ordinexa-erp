import { describe, expect, it } from "vitest";
import {
  buildSalesInvoiceAutoJournal,
  calculateMonthlyDepreciation,
  computeBudgetVariance,
  isBalanceSheetBalanced,
  validateJournalForPosting,
} from "./engine";

describe("Double-Entry Accounting Engine & Period Lock", () => {
  it("menolak posting jurnal jika periode LOCKED atau CLOSED", () => {
    const lines = buildSalesInvoiceAutoJournal({
      invoiceNo: "INV/HQ-JKT/2026/11/00042",
      dppAmount: "10000000",
      ppnAmount: "1100000",
    });

    expect(() => validateJournalForPosting({ periodStatus: "LOCKED", lines })).toThrow("PERIOD_LOCKED");
    expect(() => validateJournalForPosting({ periodStatus: "CLOSED", lines })).toThrow("PERIOD_LOCKED");

    const ok = validateJournalForPosting({ periodStatus: "OPEN", lines });
    expect(ok).toEqual({ totalDebit: "11100000.00", totalCredit: "11100000.00", lineCount: 3 });
  });

  it("menolak jurnal yang tidak seimbang (SUM debit !== SUM credit)", () => {
    expect(() =>
      validateJournalForPosting({
        periodStatus: "OPEN",
        lines: [
          { coaCode: "1-1000", coaName: "Kas", debit: "500000", credit: "0" },
          { coaCode: "4-1000", coaName: "Pendapatan", debit: "0", credit: "499999" },
        ],
      }),
    ).toThrow("UNBALANCED_JOURNAL");
  });

  it("menghitung penyusutan Garis Lurus dan Saldo Menurun tanpa menembus nilai sisa", () => {
    const sl = calculateMonthlyDepreciation({
      acquisitionCost: "24000000",
      salvageValue: "0",
      usefulLifeMonths: 48,
      accumulatedDepreciation: "0",
      method: "STRAIGHT_LINE",
    });
    expect(sl).toEqual({
      monthlyExpense: "500000.00",
      newAccumulated: "500000.00",
      bookValueAfter: "23500000.00",
    });

    const capped = calculateMonthlyDepreciation({
      acquisitionCost: "10000000",
      salvageValue: "1000000",
      usefulLifeMonths: 12,
      accumulatedDepreciation: "8800000",
      method: "STRAIGHT_LINE",
    });
    expect(capped.monthlyExpense).toBe("200000.00");
    expect(capped.bookValueAfter).toBe("1000000.00");
  });

  it("memverifikasi keseimbangan Neraca dan analisis selisih anggaran", () => {
    expect(isBalanceSheetBalanced("1500000000", "420000000", "1080000000")).toBe(true);
    expect(isBalanceSheetBalanced("1500000000", "420000000", "1000000000")).toBe(false);

    const budget = computeBudgetVariance("100000000", "92000000", 85);
    expect(budget).toEqual({
      varianceAmount: "8000000.00",
      utilizationPct: "92.00",
      isOverAlertThreshold: true,
      isOverBudget: false,
    });
  });
});

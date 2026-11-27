import { describe, expect, it } from "vitest";
import { validateJournalForPosting } from "@/modules/accounting/engine";
import { buildPayrollAutoJournal, calculateIndonesianPayroll, resolveTerCategory } from "./payroll";

describe("Indonesian Payroll Engine (BPJS & PPh 21 TER)", () => {
  it("memetakan status PTKP ke kategori TER A, B, dan C dengan benar", () => {
    expect(resolveTerCategory("TK/0")).toBe("A");
    expect(resolveTerCategory("K/0")).toBe("A");
    expect(resolveTerCategory("K/1")).toBe("B");
    expect(resolveTerCategory("K/3")).toBe("C");
  });

  it("menghormati batas upah BPJS Kesehatan (12 Jt) dan JP, serta menghitung PPh 21 TER", () => {
    const res = calculateIndonesianPayroll({
      baseSalary: "15000000",
      allowances: "1000000",
      overtimePay: "0",
      ptkpStatus: "K/1",
    });

    // Fixed wage 16jt > 12jt cap -> BPJS Kes 4% = 480.000, 1% = 120.000
    expect(res.bpjsKesCompany).toBe("480000.00");
    expect(res.bpjsKesEmployee).toBe("120000.00");
    // Fixed wage 16jt > 10.042.300 cap -> JP 2% = 200.846, 1% = 100.423
    expect(res.jpCompany).toBe("200846.00");
    expect(res.jpEmployee).toBe("100423.00");
    expect(res.terCategory).toBe("B");
    expect(Number(res.pph21Amount)).toBeGreaterThan(0);
    expect(Number(res.netSalary)).toBeLessThan(16_000_000);
  });

  it("menghasilkan Auto-Journal Payroll yang 100% seimbang (SUM Debit === SUM Kredit)", () => {
    const calc = calculateIndonesianPayroll({
      baseSalary: "9000000",
      allowances: "1000000",
      overtimePay: "500000",
      ptkpStatus: "TK/0",
    });
    const lines = buildPayrollAutoJournal("Nov 2026", calc);
    const validated = validateJournalForPosting({ periodStatus: "OPEN", lines });
    expect(validated.totalDebit).toBe(validated.totalCredit);
  });
});

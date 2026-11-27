import { addMoney, divMoney, type MoneyInput, money, mulMoney, subMoney, toDbMoney } from "@/lib/decimal";
import type { JournalLineDraft } from "@/modules/accounting/engine";

export type PtkpStatus = "TK/0" | "TK/1" | "TK/2" | "TK/3" | "K/0" | "K/1" | "K/2" | "K/3";
export type TerCategory = "A" | "B" | "C";

/** Pemetaan PTKP ke Kategori TER PPh 21 (PP 58/2023) */
export function resolveTerCategory(ptkp: PtkpStatus): TerCategory {
  if (ptkp === "TK/0" || ptkp === "TK/1" || ptkp === "K/0") return "A";
  if (ptkp === "K/3") return "C";
  return "B";
}

interface TerBracket {
  maxGross: number;
  ratePct: number;
}

/**
 * Ringkasan bracket tarif efektif bulanan PPh 21 (PP 58/2023) — dapat diperluas/override lewat DB.
 */
const TER_TABLES: Record<TerCategory, TerBracket[]> = {
  A: [
    { maxGross: 5_400_000, ratePct: 0 },
    { maxGross: 5_650_000, ratePct: 0.25 },
    { maxGross: 5_950_000, ratePct: 0.5 },
    { maxGross: 6_300_000, ratePct: 0.75 },
    { maxGross: 6_750_000, ratePct: 1.0 },
    { maxGross: 7_500_000, ratePct: 1.25 },
    { maxGross: 8_550_000, ratePct: 1.5 },
    { maxGross: 9_650_000, ratePct: 1.75 },
    { maxGross: 10_050_000, ratePct: 2.0 },
    { maxGross: 10_350_000, ratePct: 2.25 },
    { maxGross: 10_700_000, ratePct: 2.5 },
    { maxGross: 11_050_000, ratePct: 3.0 },
    { maxGross: 11_600_000, ratePct: 3.5 },
    { maxGross: 12_500_000, ratePct: 4.0 },
    { maxGross: 13_750_000, ratePct: 5.0 },
    { maxGross: 15_100_000, ratePct: 6.0 },
    { maxGross: 16_950_000, ratePct: 7.0 },
    { maxGross: 19_750_000, ratePct: 8.0 },
    { maxGross: 24_150_000, ratePct: 9.0 },
    { maxGross: 26_450_000, ratePct: 10.0 },
    { maxGross: Number.POSITIVE_INFINITY, ratePct: 15.0 },
  ],
  B: [
    { maxGross: 6_200_000, ratePct: 0 },
    { maxGross: 6_500_000, ratePct: 0.25 },
    { maxGross: 6_850_000, ratePct: 0.5 },
    { maxGross: 7_300_000, ratePct: 0.75 },
    { maxGross: 9_200_000, ratePct: 1.0 },
    { maxGross: 10_750_000, ratePct: 1.5 },
    { maxGross: 11_250_000, ratePct: 2.0 },
    { maxGross: 11_600_000, ratePct: 2.5 },
    { maxGross: 12_600_000, ratePct: 3.0 },
    { maxGross: 13_600_000, ratePct: 4.0 },
    { maxGross: 14_950_000, ratePct: 5.0 },
    { maxGross: 16_400_000, ratePct: 6.0 },
    { maxGross: 18_450_000, ratePct: 7.0 },
    { maxGross: 21_850_000, ratePct: 8.0 },
    { maxGross: 26_000_000, ratePct: 9.0 },
    { maxGross: Number.POSITIVE_INFINITY, ratePct: 14.0 },
  ],
  C: [
    { maxGross: 6_600_000, ratePct: 0 },
    { maxGross: 6_950_000, ratePct: 0.25 },
    { maxGross: 7_350_000, ratePct: 0.5 },
    { maxGross: 7_800_000, ratePct: 0.75 },
    { maxGross: 8_850_000, ratePct: 1.0 },
    { maxGross: 9_800_000, ratePct: 1.25 },
    { maxGross: 10_950_000, ratePct: 1.5 },
    { maxGross: 11_200_000, ratePct: 1.75 },
    { maxGross: 12_050_000, ratePct: 2.0 },
    { maxGross: 12_950_000, ratePct: 3.0 },
    { maxGross: 14_150_000, ratePct: 4.0 },
    { maxGross: 15_550_000, ratePct: 5.0 },
    { maxGross: 17_050_000, ratePct: 6.0 },
    { maxGross: 19_500_000, ratePct: 7.0 },
    { maxGross: 22_700_000, ratePct: 8.0 },
    { maxGross: 26_600_000, ratePct: 9.0 },
    { maxGross: Number.POSITIVE_INFINITY, ratePct: 13.0 },
  ],
};

export function lookupTerRatePct(category: TerCategory, taxableGross: MoneyInput): number {
  const grossNum = money(taxableGross).toNumber();
  const table = TER_TABLES[category];
  const matched = table.find((b) => grossNum <= b.maxGross);
  return matched ? matched.ratePct : 0;
}

export interface PayrollInput {
  baseSalary: MoneyInput;
  allowances?: MoneyInput;
  overtimePay?: MoneyInput;
  ptkpStatus: PtkpStatus;
  jkkRatePct?: MoneyInput; // default 0.24% (risiko sangat rendah)
  bpjsKesCap?: MoneyInput; // default Rp 12.000.000
  bpjsJpCap?: MoneyInput; // default Rp 10.042.300
}

export interface PayrollCalculationResult {
  grossCashIncome: string;
  bpjsKesCompany: string;
  bpjsKesEmployee: string;
  jhtCompany: string;
  jhtEmployee: string;
  jkkCompany: string;
  jkmCompany: string;
  jpCompany: string;
  jpEmployee: string;
  totalBpjsCompany: string;
  totalBpjsEmployee: string;
  taxableGrossPph21: string;
  terCategory: TerCategory;
  terRatePct: number;
  pph21Amount: string;
  netSalary: string;
}

/**
 * Engine Penggajian Indonesia (BPJS Kesehatan, BPJS Ketenagakerjaan & PPh 21 TER)
 * 100% menggunakan decimal.js sesuai docs/business-rules.md.
 */
export function calculateIndonesianPayroll(input: PayrollInput): PayrollCalculationResult {
  const base = money(input.baseSalary);
  const allow = money(input.allowances ?? 0);
  const ot = money(input.overtimePay ?? 0);
  const jkkPct = money(input.jkkRatePct ?? "0.24");
  const kesCap = money(input.bpjsKesCap ?? "12000000");
  const jpCap = money(input.bpjsJpCap ?? "10042300");

  const fixedWage = addMoney(base, allow);
  const grossCash = addMoney(fixedWage, ot);

  const kesBase = fixedWage.gt(kesCap) ? kesCap : fixedWage;
  const jpBase = fixedWage.gt(jpCap) ? jpCap : fixedWage;

  const bpjsKesCompany = divMoney(mulMoney(kesBase, 4), 100);
  const bpjsKesEmployee = divMoney(mulMoney(kesBase, 1), 100);
  const jhtCompany = divMoney(mulMoney(fixedWage, "3.7"), 100);
  const jhtEmployee = divMoney(mulMoney(fixedWage, 2), 100);
  const jkkCompany = divMoney(mulMoney(fixedWage, jkkPct), 100);
  const jkmCompany = divMoney(mulMoney(fixedWage, "0.3"), 100);
  const jpCompany = divMoney(mulMoney(jpBase, 2), 100);
  const jpEmployee = divMoney(mulMoney(jpBase, 1), 100);

  const totalBpjsCompany = addMoney(
    addMoney(bpjsKesCompany, jhtCompany),
    addMoney(addMoney(jkkCompany, jkmCompany), jpCompany),
  );
  const totalBpjsEmployee = addMoney(addMoney(bpjsKesEmployee, jhtEmployee), jpEmployee);

  // Bruto pajak PPh 21 = penghasilan kas + premi asuransi ditanggung perusahaan (BPJS Kes, JKK, JKM)
  const taxableGross = addMoney(grossCash, addMoney(bpjsKesCompany, addMoney(jkkCompany, jkmCompany)));
  const terCategory = resolveTerCategory(input.ptkpStatus);
  const terRatePct = lookupTerRatePct(terCategory, taxableGross);
  const pph21 = divMoney(mulMoney(taxableGross, terRatePct), 100);

  const netSalary = subMoney(subMoney(grossCash, totalBpjsEmployee), pph21);

  return {
    grossCashIncome: toDbMoney(grossCash),
    bpjsKesCompany: toDbMoney(bpjsKesCompany),
    bpjsKesEmployee: toDbMoney(bpjsKesEmployee),
    jhtCompany: toDbMoney(jhtCompany),
    jhtEmployee: toDbMoney(jhtEmployee),
    jkkCompany: toDbMoney(jkkCompany),
    jkmCompany: toDbMoney(jkmCompany),
    jpCompany: toDbMoney(jpCompany),
    jpEmployee: toDbMoney(jpEmployee),
    totalBpjsCompany: toDbMoney(totalBpjsCompany),
    totalBpjsEmployee: toDbMoney(totalBpjsEmployee),
    taxableGrossPph21: toDbMoney(taxableGross),
    terCategory,
    terRatePct,
    pph21Amount: toDbMoney(pph21),
    netSalary: toDbMoney(netSalary),
  };
}

/** Auto-Journal Builder Payroll Bulanan (seimbang otomatis untuk AccountingEngine) */
export function buildPayrollAutoJournal(periodLabel: string, calc: PayrollCalculationResult): JournalLineDraft[] {
  const totalBpjsPayable = addMoney(calc.totalBpjsCompany, calc.totalBpjsEmployee);
  return [
    {
      coaCode: "6-1000",
      coaName: "Beban Gaji, Lembur & Tunjangan",
      debit: calc.grossCashIncome,
      credit: "0.00",
      description: `Beban Gaji ${periodLabel}`,
    },
    {
      coaCode: "6-1100",
      coaName: "Beban BPJS Perusahaan",
      debit: calc.totalBpjsCompany,
      credit: "0.00",
      description: `BPJS Perusahaan ${periodLabel}`,
    },
    {
      coaCode: "2-1500",
      coaName: "Utang Gaji & Tunjangan",
      debit: "0.00",
      credit: calc.netSalary,
      description: `Take-Home Pay ${periodLabel}`,
    },
    {
      coaCode: "2-1400",
      coaName: "Utang BPJS",
      debit: "0.00",
      credit: toDbMoney(totalBpjsPayable),
      description: `Utang BPJS Kes & TK ${periodLabel}`,
    },
    {
      coaCode: "2-1300",
      coaName: "Utang Pajak PPh 21",
      debit: "0.00",
      credit: calc.pph21Amount,
      description: `Utang PPh 21 TER ${periodLabel}`,
    },
  ];
}

import { addMoney, divMoney, type MoneyInput, money, mulMoney, subMoney, toDbMoney, toDbQty } from "@/lib/decimal";

export interface MwaIncomingInput {
  currentQty: MoneyInput;
  currentAvgCost: MoneyInput;
  incomingQty: MoneyInput;
  incomingUnitCost: MoneyInput;
}

export interface MwaIncomingResult {
  newQty: string;
  newAvgCost: string;
  totalIncomingCost: string;
}

/**
 * Menghitung Moving Weighted Average (MWA) saat penerimaan stok masuk.
 * NewAvgCost = ((CurrentQty * CurrentAvgCost) + (IncomingQty * IncomingUnitCost)) / (CurrentQty + IncomingQty)
 */
export function calculateMovingWeightedAverage(input: MwaIncomingInput): MwaIncomingResult {
  const curQty = money(input.currentQty);
  const curAvg = money(input.currentAvgCost);
  const inQty = money(input.incomingQty);
  const inCost = money(input.incomingUnitCost);

  if (curQty.isNegative()) throw new Error("Stok awal tidak boleh negatif.");
  if (inQty.lte(0)) throw new Error("Kuantitas penerimaan stok harus lebih besar dari 0.");
  if (inCost.isNegative()) throw new Error("Harga beli satuan tidak boleh negatif.");

  const currentValue = mulMoney(curQty, curAvg);
  const incomingValue = mulMoney(inQty, inCost);
  const totalQty = addMoney(curQty, inQty);
  const totalValue = addMoney(currentValue, incomingValue);
  const newAvg = divMoney(totalValue, totalQty);

  return {
    newQty: toDbQty(totalQty),
    newAvgCost: toDbQty(newAvg),
    totalIncomingCost: toDbMoney(incomingValue),
  };
}

export interface StockIssueInput {
  currentQtyAvailable: MoneyInput;
  currentAvgCost: MoneyInput;
  outgoingQty: MoneyInput;
}

export interface StockIssueResult {
  remainingQty: string;
  cogsAmount: string;
  avgCostAfter: string;
}

/**
 * Pengeluaran stok (Sales DO / Pemakaian) — menolak stok minus dan menjaga avg cost tetap.
 */
export function calculateStockIssue(input: StockIssueInput): StockIssueResult {
  const avail = money(input.currentQtyAvailable);
  const avg = money(input.currentAvgCost);
  const outQty = money(input.outgoingQty);

  if (outQty.lte(0)) throw new Error("Kuantitas pengeluaran stok harus lebih besar dari 0.");
  if (avail.lt(outQty)) {
    throw new Error("INSUFFICIENT_STOCK");
  }

  const remaining = subMoney(avail, outQty);
  const cogs = mulMoney(outQty, avg);

  return {
    remainingQty: toDbQty(remaining),
    cogsAmount: toDbMoney(cogs),
    avgCostAfter: toDbQty(avg),
  };
}

/** Konversi satuan bertingkat, misal 2.5 Karton * 12 Box = 30.0000 Box */
export function convertUomQuantity(qty: MoneyInput, conversionFactor: MoneyInput): string {
  const factor = money(conversionFactor);
  if (factor.lte(0)) throw new Error("Faktor konversi satuan harus lebih besar dari 0.");
  return toDbQty(mulMoney(qty, factor));
}

export interface OpnameVarianceResult {
  varianceQty: string;
  varianceValue: string;
  direction: "SURPLUS" | "SHORTAGE" | "MATCHED";
}

/** Menghitung selisih Stock Opname (fisik - sistem) & nilai jurnal penyesuaiannya */
export function calculateOpnameVariance(
  systemQty: MoneyInput,
  countedQty: MoneyInput,
  avgUnitCost: MoneyInput,
): OpnameVarianceResult {
  const diff = subMoney(countedQty, systemQty);
  const val = mulMoney(diff, avgUnitCost);
  const direction = diff.isZero() ? "MATCHED" : diff.gt(0) ? "SURPLUS" : "SHORTAGE";
  return {
    varianceQty: toDbQty(diff),
    varianceValue: toDbMoney(val),
    direction,
  };
}

export interface ReorderRecommendation {
  needsReorder: boolean;
  recommendedQty: string;
}

export function evaluateReorderRecommendation(
  qtyAvailable: MoneyInput,
  minStock: MoneyInput,
  maxStock: MoneyInput,
): ReorderRecommendation {
  const avail = money(qtyAvailable);
  const min = money(minStock);
  const max = money(maxStock);

  if (avail.gt(min)) {
    return { needsReorder: false, recommendedQty: "0.0000" };
  }
  const target = max.gt(avail) ? subMoney(max, avail) : subMoney(min, avail);
  return {
    needsReorder: true,
    recommendedQty: toDbQty(target.gt(0) ? target : 0),
  };
}

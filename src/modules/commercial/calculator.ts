import { addMoney, divMoney, type MoneyInput, money, mulMoney, subMoney, sumMoney, toDbMoney } from "@/lib/decimal";

export interface DocumentLineInput {
  qty: MoneyInput;
  unitPrice: MoneyInput;
  discountPct?: MoneyInput;
}

export interface DocumentCalculationInput {
  items: DocumentLineInput[];
  transactionDiscountPct?: MoneyInput;
  ppnRatePct?: MoneyInput;
  pph23RatePct?: MoneyInput;
}

export interface DocumentCalculationResult {
  grossSubtotal: string;
  itemDiscountTotal: string;
  transactionDiscountTotal: string;
  dppAmount: string;
  ppnAmount: string;
  pph23Withholding: string;
  grandTotal: string;
  netPayable: string;
}

/**
 * Kalkulator transaksi Penjualan & Pembelian presisi tinggi (decimal.js).
 * Mendukung diskon per item, diskon transaksi, PPN (default 11%), dan pemotongan PPh 23 (opsional).
 */
export function calculateDocumentTotals(input: DocumentCalculationInput): DocumentCalculationResult {
  const txDiscPct = money(input.transactionDiscountPct ?? 0);
  const ppnPct = money(input.ppnRatePct ?? 11);
  const pphPct = money(input.pph23RatePct ?? 0);

  if (txDiscPct.lt(0) || txDiscPct.gt(100)) throw new Error("Diskon transaksi harus antara 0% dan 100%.");

  const lineGrosses = input.items.map((item) => mulMoney(item.qty, item.unitPrice));
  const lineDiscounts = input.items.map((item, i) => {
    const discPct = money(item.discountPct ?? 0);
    if (discPct.lt(0) || discPct.gt(100)) throw new Error("Diskon item harus antara 0% dan 100%.");
    return divMoney(mulMoney(lineGrosses[i], discPct), 100);
  });

  const grossSubtotal = sumMoney(lineGrosses);
  const itemDiscountTotal = sumMoney(lineDiscounts);
  const afterItemDiscount = subMoney(grossSubtotal, itemDiscountTotal);
  const transactionDiscountTotal = divMoney(mulMoney(afterItemDiscount, txDiscPct), 100);
  const dppAmount = subMoney(afterItemDiscount, transactionDiscountTotal);
  const ppnAmount = divMoney(mulMoney(dppAmount, ppnPct), 100);
  const pph23Withholding = divMoney(mulMoney(dppAmount, pphPct), 100);
  const grandTotal = addMoney(dppAmount, ppnAmount);
  const netPayable = subMoney(grandTotal, pph23Withholding);

  return {
    grossSubtotal: toDbMoney(grossSubtotal),
    itemDiscountTotal: toDbMoney(itemDiscountTotal),
    transactionDiscountTotal: toDbMoney(transactionDiscountTotal),
    dppAmount: toDbMoney(dppAmount),
    ppnAmount: toDbMoney(ppnAmount),
    pph23Withholding: toDbMoney(pph23Withholding),
    grandTotal: toDbMoney(grandTotal),
    netPayable: toDbMoney(netPayable),
  };
}

export interface OpenInvoiceTarget {
  id: string;
  invoiceNo: string;
  totalAmount: MoneyInput;
  paidAmount: MoneyInput;
}

export interface InvoiceAllocationResult {
  id: string;
  invoiceNo: string;
  allocatedAmount: string;
  newPaidAmount: string;
  remainingBalance: string;
  newStatus: "UNPAID" | "PARTIAL_PAID" | "PAID";
}

export interface PaymentAllocationSummary {
  allocations: InvoiceAllocationResult[];
  totalAllocated: string;
  unallocatedRemainder: string;
}

/**
 * Alokasi pembayaran (penuh maupun partial payment) ke satu atau banyak faktur secara FIFO.
 */
export function allocatePaymentToInvoices(
  paymentAmount: MoneyInput,
  invoices: OpenInvoiceTarget[],
): PaymentAllocationSummary {
  let remainingPayment = money(paymentAmount);
  if (remainingPayment.lte(0)) {
    throw new Error("Nominal pembayaran harus lebih besar dari 0.");
  }

  const allocations: InvoiceAllocationResult[] = [];
  let totalAllocated = money(0);

  for (const inv of invoices) {
    const total = money(inv.totalAmount);
    const alreadyPaid = money(inv.paidAmount);
    const outstanding = subMoney(total, alreadyPaid);

    if (outstanding.lte(0) || remainingPayment.lte(0)) {
      continue;
    }

    const applied = remainingPayment.gte(outstanding) ? outstanding : remainingPayment;
    const newPaid = addMoney(alreadyPaid, applied);
    const newRemaining = subMoney(total, newPaid);
    const newStatus: "UNPAID" | "PARTIAL_PAID" | "PAID" = newRemaining.isZero()
      ? "PAID"
      : newPaid.gt(0)
        ? "PARTIAL_PAID"
        : "UNPAID";

    allocations.push({
      id: inv.id,
      invoiceNo: inv.invoiceNo,
      allocatedAmount: toDbMoney(applied),
      newPaidAmount: toDbMoney(newPaid),
      remainingBalance: toDbMoney(newRemaining),
      newStatus,
    });

    remainingPayment = subMoney(remainingPayment, applied);
    totalAllocated = addMoney(totalAllocated, applied);
  }

  return {
    allocations,
    totalAllocated: toDbMoney(totalAllocated),
    unallocatedRemainder: toDbMoney(remainingPayment),
  };
}

/** Kalkulasi komisi tenaga penjual berdasarkan DPP/omzet bersih */
export function calculateSalesCommission(netRevenue: MoneyInput, commissionRatePct: MoneyInput): string {
  return toDbMoney(divMoney(mulMoney(netRevenue, commissionRatePct), 100));
}

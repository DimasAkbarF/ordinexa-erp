import { describe, expect, it } from "vitest";
import { allocatePaymentToInvoices, calculateDocumentTotals, calculateSalesCommission } from "./calculator";

describe("Commercial Calculator (Sales & Purchasing)", () => {
  it("menghitung diskon item, diskon transaksi, PPN 11%, dan PPh 23 2% tanpa float drift", () => {
    const res = calculateDocumentTotals({
      items: [
        { qty: "10", unitPrice: "100000", discountPct: "10" }, // 1.000.000 - 100.000 = 900.000
        { qty: "2", unitPrice: "50000", discountPct: "0" }, // 100.000
      ],
      transactionDiscountPct: "5", // 5% dari 1.000.000 = 50.000 -> DPP 950.000
      ppnRatePct: "11", // 104.500
      pph23RatePct: "2", // 19.000
    });

    expect(res.grossSubtotal).toBe("1100000.00");
    expect(res.itemDiscountTotal).toBe("100000.00");
    expect(res.transactionDiscountTotal).toBe("50000.00");
    expect(res.dppAmount).toBe("950000.00");
    expect(res.ppnAmount).toBe("104500.00");
    expect(res.pph23Withholding).toBe("19000.00");
    expect(res.grandTotal).toBe("1054500.00");
    expect(res.netPayable).toBe("1035500.00");
  });

  it("mengalokasikan 1 pembayaran ke banyak faktur termasuk partial payment", () => {
    const res = allocatePaymentToInvoices("15000000", [
      { id: "inv-1", invoiceNo: "INV/HQ-JKT/2026/11/00001", totalAmount: "10000000", paidAmount: "0" },
      { id: "inv-2", invoiceNo: "INV/HQ-JKT/2026/11/00002", totalAmount: "8000000", paidAmount: "1000000" },
    ]);

    expect(res.totalAllocated).toBe("15000000.00");
    expect(res.unallocatedRemainder).toBe("0.00");
    expect(res.allocations[0]).toMatchObject({
      invoiceNo: "INV/HQ-JKT/2026/11/00001",
      allocatedAmount: "10000000.00",
      remainingBalance: "0.00",
      newStatus: "PAID",
    });
    expect(res.allocations[1]).toMatchObject({
      invoiceNo: "INV/HQ-JKT/2026/11/00002",
      allocatedAmount: "5000000.00",
      newPaidAmount: "6000000.00",
      remainingBalance: "2000000.00",
      newStatus: "PARTIAL_PAID",
    });
  });

  it("menghitung komisi tenaga penjual secara akurat", () => {
    expect(calculateSalesCommission("125000000", "2.5")).toBe("3125000.00");
  });
});

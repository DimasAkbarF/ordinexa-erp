import { describe, expect, it } from "vitest";
import {
  calculateMovingWeightedAverage,
  calculateOpnameVariance,
  calculateStockIssue,
  convertUomQuantity,
  evaluateReorderRecommendation,
} from "./valuation";

describe("Inventory Valuation Engine (Moving Weighted Average)", () => {
  it("menghitung ulang rata-rata tertimbang dengan presisi 4 desimal saat stok masuk", () => {
    // 10 pcs @ Rp 100.000 + 20 pcs @ Rp 115.000 = Rp 3.300.000 / 30 = Rp 110.000,0000
    const res = calculateMovingWeightedAverage({
      currentQty: "10",
      currentAvgCost: "100000",
      incomingQty: "20",
      incomingUnitCost: "115000",
    });
    expect(res.newQty).toBe("30.0000");
    expect(res.newAvgCost).toBe("110000.0000");
    expect(res.totalIncomingCost).toBe("2300000.00");
  });

  it("menjaga avg cost tetap saat pengeluaran stok dan menolak stok minus", () => {
    const out = calculateStockIssue({
      currentQtyAvailable: "30",
      currentAvgCost: "110000",
      outgoingQty: "5",
    });
    expect(out.remainingQty).toBe("25.0000");
    expect(out.cogsAmount).toBe("550000.00");
    expect(out.avgCostAfter).toBe("110000.0000");

    expect(() =>
      calculateStockIssue({
        currentQtyAvailable: "4",
        currentAvgCost: "110000",
        outgoingQty: "5",
      }),
    ).toThrow("INSUFFICIENT_STOCK");
  });

  it("melakukan konversi satuan bertingkat dengan akurat", () => {
    // 2.5 Karton -> 1 Karton = 24 Pcs -> 60.0000 Pcs
    expect(convertUomQuantity("2.5", "24")).toBe("60.0000");
  });

  it("menghitung selisih Stock Opname (surplus, shortage, matched)", () => {
    const shortage = calculateOpnameVariance("50", "47", "110000");
    expect(shortage).toEqual({
      varianceQty: "-3.0000",
      varianceValue: "-330000.00",
      direction: "SHORTAGE",
    });

    const surplus = calculateOpnameVariance("50", "52", "110000");
    expect(surplus.direction).toBe("SURPLUS");
    expect(surplus.varianceValue).toBe("220000.00");
  });

  it("memberikan rekomendasi pemesanan ulang saat stok menyentuh batas minimum", () => {
    expect(evaluateReorderRecommendation("8", "10", "50")).toEqual({
      needsReorder: true,
      recommendedQty: "42.0000",
    });
    expect(evaluateReorderRecommendation("25", "10", "50")).toEqual({
      needsReorder: false,
      recommendedQty: "0.0000",
    });
  });
});

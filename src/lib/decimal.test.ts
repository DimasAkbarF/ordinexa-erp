import { describe, expect, it } from "vitest";
import { addMoney, isJournalBalanced, mulMoney, subMoney, toDbMoney, toDbQty } from "./decimal";
import { formatIDR } from "./format";

describe("Financial Precision (decimal.js)", () => {
  it("eliminates IEEE 754 float drift on 0.1 + 0.2", () => {
    expect(toDbMoney(addMoney("0.1", "0.2"))).toBe("0.30");
  });

  it("calculates PPN 11% accurately and rounds half-up", () => {
    const dpp = "1250000.00";
    const ppn = mulMoney(dpp, "0.11");
    expect(toDbMoney(ppn)).toBe("137500.00");
    expect(toDbMoney(addMoney(dpp, ppn))).toBe("1387500.00");
  });

  it("handles 4-decimal quantity & moving weighted average precision", () => {
    expect(toDbQty(subMoney("100.5000", "0.1255"))).toBe("100.3745");
  });

  it("validates double-entry journal balance invariant", () => {
    expect(
      isJournalBalanced([
        { debit: "1110000.00", credit: "0" },
        { debit: "0", credit: "1000000.00" },
        { debit: "0", credit: "110000.00" },
      ]),
    ).toBe(true);

    expect(
      isJournalBalanced([
        { debit: "1110000.00", credit: "0" },
        { debit: "0", credit: "1109999.99" },
      ]),
    ).toBe(false);

    expect(isJournalBalanced([{ debit: "100.00", credit: "100.00" }])).toBe(false);
  });
});

describe("Indonesian Currency Formatter", () => {
  it("formats IDR positive and negative values properly", () => {
    expect(formatIDR("12450000.5")).toBe("Rp 12.450.000,50");
    expect(formatIDR("-1250000", { accounting: true })).toBe("(Rp 1.250.000,00)");
    expect(formatIDR("5000000", { decimals: 0 })).toBe("Rp 5.000.000");
  });
});

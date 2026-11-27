import { describe, expect, it } from "vitest";
import { formatDocumentNumber } from "./service";

describe("Auto-Numbering Engine", () => {
  it("memformat pola standar INV/{BRANCH}/{YYYY}/{MM}/{SEQ:5}", () => {
    const result = formatDocumentNumber({
      pattern: "{PREFIX}/{BRANCH}/{YYYY}/{MM}/{SEQ:5}",
      prefix: "INV",
      branchCode: "HQ-JKT",
      date: new Date("2026-11-28T00:00:00Z"),
      sequence: 42,
    });
    expect(result).toBe("INV/HQ-JKT/2026/11/00042");
  });

  it("mendukung pola kustom tahunan 2 digit & lebar sequence 4", () => {
    const result = formatDocumentNumber({
      pattern: "{PREFIX}-{YY}{MM}-{SEQ:4}",
      prefix: "PO",
      branchCode: "SBY",
      date: new Date("2026-03-05T00:00:00Z"),
      sequence: 7,
    });
    expect(result).toBe("PO-2603-0007");
  });
});

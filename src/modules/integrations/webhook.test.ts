import { describe, expect, it } from "vitest";
import { hashApiKey, signWebhookPayload, verifyWebhookSignature } from "./webhook";

describe("Webhook HMAC-SHA256 & API Key Hashing", () => {
  it("menandatangani & memverifikasi webhook serta menolak replay attack", () => {
    const secret = "whsec_nexora_test_secret";
    const body = JSON.stringify({ event: "sales.invoice.paid", invoiceNo: "INV/HQ-JKT/2026/11/00042" });
    const ts = 1795800000;

    const header = signWebhookPayload({ secret, timestampSec: ts, body });
    expect(verifyWebhookSignature({ secret, header, body, nowSec: ts + 60 })).toBe(true);
    expect(verifyWebhookSignature({ secret, header, body: `${body} `, nowSec: ts + 60 })).toBe(false);
    expect(verifyWebhookSignature({ secret, header, body, nowSec: ts + 600 })).toBe(false);
  });

  it("menghasilkan hash SHA-256 deterministik 64 karakter hex untuk API Key", () => {
    const h = hashApiKey("nxr_live_1234567890abcdef");
    expect(h).toHaveLength(64);
    expect(h).toBe(hashApiKey("nxr_live_1234567890abcdef"));
  });
});

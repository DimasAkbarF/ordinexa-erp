import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/** Hash SHA-256 untuk menyimpan API Key di Neon tanpa pernah menyimpan plaintext */
export function hashApiKey(rawKey: string): string {
  return createHash("sha256").update(rawKey, "utf8").digest("hex");
}

/** Menghasilkan header X-Nexora-Signature: t=<unix>,v1=<hmac_sha256_hex> */
export function signWebhookPayload(params: {
  secret: string;
  timestampSec: number;
  body: string;
}): string {
  const signedPayload = `${params.timestampSec}.${params.body}`;
  const sig = createHmac("sha256", params.secret).update(signedPayload, "utf8").digest("hex");
  return `t=${params.timestampSec},v1=${sig}`;
}

/** Verifikasi constant-time HMAC-SHA256 + perlindungan replay attack */
export function verifyWebhookSignature(params: {
  secret: string;
  header: string;
  body: string;
  nowSec?: number;
  toleranceSec?: number;
}): boolean {
  const nowSec = params.nowSec ?? Math.floor(Date.now() / 1000);
  const tolerance = params.toleranceSec ?? 300;

  const parts = Object.fromEntries(params.header.split(",").map((kv) => kv.split("=")));
  const ts = Number(parts.t);
  const v1 = parts.v1;
  if (!Number.isFinite(ts) || !v1) return false;
  if (Math.abs(nowSec - ts) > tolerance) return false;

  const expected = createHmac("sha256", params.secret).update(`${ts}.${params.body}`, "utf8").digest("hex");
  const a = Buffer.from(v1, "hex");
  const b = Buffer.from(expected, "hex");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

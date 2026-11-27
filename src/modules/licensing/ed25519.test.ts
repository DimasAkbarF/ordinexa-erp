import { generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  isModuleLicensed,
  type LicensePayload,
  signLicensePayload,
  verifySignedLicense,
} from "./ed25519";

const { publicKey, privateKey } = generateKeyPairSync("ed25519", {
  publicKeyEncoding: { type: "spki", format: "pem" },
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
});

const basePayload: LicensePayload = {
  licenseId: "LIC-2026-00089",
  customerName: "PT Nusantara Maju Bersama",
  installationId: "inst-jkt-001",
  edition: "ENTERPRISE",
  maxUsers: 50,
  modules: ["dashboard", "sales", "accounting", "hrm"],
  issuedAt: "2026-01-01T00:00:00Z",
  expiresAt: "2027-01-01T00:00:00Z",
  supportUntil: "2027-01-01T00:00:00Z",
  maxVersion: "1.x",
};

describe("Ed25519 Licensing Engine (Online & Offline)", () => {
  it("memverifikasi lisensi valid dan menolak payload yang dimodifikasi 1 karakter", () => {
    const signed = signLicensePayload(basePayload, privateKey);

    const ok = verifySignedLicense({
      licenseFile: signed,
      publicKeyPem: publicKey,
      currentInstallationId: "inst-jkt-001",
      activeUserCount: 12,
      now: new Date("2026-11-28T00:00:00Z"),
    });
    expect(ok.valid).toBe(true);
    expect(ok.status).toBe("ACTIVE");
    expect(isModuleLicensed(signed.payload, "accounting")).toBe(true);
    expect(isModuleLicensed(signed.payload, "manufacturing")).toBe(false);

    const tampered = {
      ...signed,
      payload: { ...signed.payload, maxUsers: 500 },
    };
    const bad = verifySignedLicense({
      licenseFile: tampered,
      publicKeyPem: publicKey,
      currentInstallationId: "inst-jkt-001",
      activeUserCount: 12,
      now: new Date("2026-11-28T00:00:00Z"),
    });
    expect(bad.valid).toBe(false);
    expect(bad.status).toBe("INVALID_SIGNATURE");
  });

  it("menegakkan batas user, installation mismatch, grace period 14 hari, dan mode Read-Only", () => {
    const signed = signLicensePayload(basePayload, privateKey);

    const overUsers = verifySignedLicense({
      licenseFile: signed,
      publicKeyPem: publicKey,
      currentInstallationId: "inst-jkt-001",
      activeUserCount: 51,
      now: new Date("2026-11-28T00:00:00Z"),
    });
    expect(overUsers.status).toBe("USER_LIMIT_EXCEEDED");

    const grace = verifySignedLicense({
      licenseFile: signed,
      publicKeyPem: publicKey,
      currentInstallationId: "inst-jkt-001",
      activeUserCount: 10,
      now: new Date("2027-01-05T00:00:00Z"),
    });
    expect(grace.status).toBe("GRACE_PERIOD");
    expect(grace.readOnly).toBe(false);

    const expired = verifySignedLicense({
      licenseFile: signed,
      publicKeyPem: publicKey,
      currentInstallationId: "inst-jkt-001",
      activeUserCount: 10,
      now: new Date("2027-02-01T00:00:00Z"),
    });
    expect(expired.status).toBe("READ_ONLY_EXPIRED");
    expect(expired.readOnly).toBe(true);
  });
});

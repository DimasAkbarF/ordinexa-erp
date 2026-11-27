import { createPrivateKey, createPublicKey, sign, verify } from "node:crypto";

export type LicenseEdition = "STARTER" | "GROWTH" | "ENTERPRISE";

export interface LicensePayload {
  licenseId: string;
  customerName: string;
  installationId: string;
  edition: LicenseEdition;
  maxUsers: number;
  modules: string[];
  issuedAt: string;
  expiresAt: string;
  supportUntil: string;
  maxVersion: string;
}

export interface SignedLicenseFile {
  payload: LicensePayload;
  signature: string; // base64 Ed25519 signature over canonical JSON payload
}

export type LicenseVerificationStatus =
  | "ACTIVE"
  | "GRACE_PERIOD"
  | "READ_ONLY_EXPIRED"
  | "INVALID_SIGNATURE"
  | "INSTALLATION_MISMATCH"
  | "USER_LIMIT_EXCEEDED";

export interface LicenseVerificationResult {
  valid: boolean;
  readOnly: boolean;
  status: LicenseVerificationStatus;
  graceDaysRemaining?: number;
  message: string;
}

const GRACE_PERIOD_DAYS = 14;

/** Canonical JSON serialization untuk tanda tangan deterministik */
export function canonicalizePayload(payload: LicensePayload): Buffer {
  return Buffer.from(JSON.stringify(payload), "utf8");
}

/** Menandatangani file lisensi menggunakan Ed25519 Private Key (sisi vendor) */
export function signLicensePayload(payload: LicensePayload, privateKeyPem: string): SignedLicenseFile {
  const key = createPrivateKey(privateKeyPem);
  const sig = sign(null, canonicalizePayload(payload), key);
  return {
    payload,
    signature: sig.toString("base64"),
  };
}

/**
 * Verifikasi file lisensi Online maupun Offline menggunakan Ed25519 Public Key.
 * Menegakkan integritas kriptografi, kecocokan installationId, batas user, dan grace period 14 hari.
 */
export function verifySignedLicense(params: {
  licenseFile: SignedLicenseFile;
  publicKeyPem: string;
  currentInstallationId: string;
  activeUserCount: number;
  now?: Date;
}): LicenseVerificationResult {
  const { licenseFile, publicKeyPem, currentInstallationId, activeUserCount } = params;
  const now = params.now ?? new Date();

  let signatureValid = false;
  try {
    const pubKey = createPublicKey(publicKeyPem);
    const sigBuf = Buffer.from(licenseFile.signature, "base64");
    signatureValid = verify(null, canonicalizePayload(licenseFile.payload), pubKey, sigBuf);
  } catch {
    signatureValid = false;
  }

  if (!signatureValid) {
    return {
      valid: false,
      readOnly: true,
      status: "INVALID_SIGNATURE",
      message: "Tanda tangan digital Ed25519 lisensi tidak valid atau file telah dimodifikasi.",
    };
  }

  if (licenseFile.payload.installationId !== currentInstallationId) {
    return {
      valid: false,
      readOnly: true,
      status: "INSTALLATION_MISMATCH",
      message: "Identitas instalasi tidak cocok dengan lisensi ini. Gunakan prosedur pemindahan instalasi.",
    };
  }

  if (activeUserCount > licenseFile.payload.maxUsers) {
    return {
      valid: false,
      readOnly: false,
      status: "USER_LIMIT_EXCEEDED",
      message: `Jumlah pengguna aktif (${activeUserCount}) melebihi batas lisensi (${licenseFile.payload.maxUsers}).`,
    };
  }

  const expiresAt = new Date(licenseFile.payload.expiresAt);
  if (now.getTime() <= expiresAt.getTime()) {
    return {
      valid: true,
      readOnly: false,
      status: "ACTIVE",
      message: "Lisensi aktif dan terverifikasi.",
    };
  }

  const msSinceExpiry = now.getTime() - expiresAt.getTime();
  const daysSinceExpiry = Math.floor(msSinceExpiry / (1000 * 60 * 60 * 24));
  if (daysSinceExpiry < GRACE_PERIOD_DAYS) {
    const remaining = GRACE_PERIOD_DAYS - daysSinceExpiry;
    return {
      valid: true,
      readOnly: false,
      status: "GRACE_PERIOD",
      graceDaysRemaining: remaining,
      message: `Lisensi telah kedaluwarsa. Masa tenggang tersisa ${remaining} hari sebelum mode Read-Only.`,
    };
  }

  return {
    valid: false,
    readOnly: true,
    status: "READ_ONLY_EXPIRED",
    message: "Masa tenggang lisensi berakhir. Sistem berjalan dalam mode Read-Only (data tetap aman & dapat diekspor).",
  };
}

export function isModuleLicensed(payload: LicensePayload, moduleId: string): boolean {
  return payload.modules.includes(moduleId);
}

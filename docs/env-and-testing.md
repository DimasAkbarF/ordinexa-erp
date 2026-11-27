# Environment Variables & Testing Strategy — NEXORA ERP

Dokumen ini mendefinisikan kontrak `.env` per fase pengembangan serta standar pengujian otomatis (**Vitest** + **Playwright**) agar setiap fase lulus Verification Gate dengan bukti konkret.

---

## 1. Kontrak Environment Variables (`.env.example` Spec)

> **Peringatan Keamanan**: Jangan pernah commit `.env` atau `.env.local` ke git. Hanya `.env.example` (berisi placeholder kosong) yang boleh di-commit.

### Wajib Sejak Phase 0 – Phase 1
```bash
# PostgreSQL — Dual-Driver Otomatis (src/db/index.ts)
# 1) InstaBox Cloud VM / Docker lokal (TCP Pool via `instabox port-forward <box> 5432:5432`):
DATABASE_URL="postgresql://nexora:nexora_dev_change_me@127.0.0.1:5432/nexora"
DIRECT_DATABASE_URL="postgresql://nexora:nexora_dev_change_me@127.0.0.1:5432/nexora"
# 2) Neon PostgreSQL (Production 24/7 — otomatis pakai neon-http):
# DATABASE_URL="postgresql://user:pass@ep-xxx-pooler.ap-southeast-1.aws.neon.tech/nexora?sslmode=require"
# DIRECT_DATABASE_URL="postgresql://user:pass@ep-xxx.ap-southeast-1.aws.neon.tech/nexora?sslmode=require"

# Better Auth & App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
BETTER_AUTH_SECRET="<random-32-byte-hex>"
BETTER_AUTH_URL="http://localhost:3000"

# Enkripsi Kredensial at-Rest (2FA Secret, SMTP, API Keys pihak ketiga)
ENCRYPTION_KEY="<random-32-byte-hex-aes-256-gcm>"
```

### Dibutuhkan Mulai Phase 4 – Phase 6 (Opsional di Awal)
```bash
# Object Storage (Cloudflare R2 / S3 Compatible) — Modul 2, 10, 12, 15, 19
STORAGE_ENDPOINT="https://<account-id>.r2.cloudflarestorage.com"
STORAGE_BUCKET="nexora-erp-files"
STORAGE_ACCESS_KEY_ID=""
STORAGE_SECRET_ACCESS_KEY=""

# Cron & Scheduled Jobs — Modul 5, 8, 17, 18, 19
CRON_SECRET="<random-32-byte-hex>"

# Licensing (Ed25519 Public Key untuk verifikasi offline/online) — Modul 20
NEXORA_LICENSE_PUBLIC_KEY="-----BEGIN PUBLIC KEY-----\n...\n-----END PUBLIC KEY-----"
NEXORA_LICENSE_SERVER_URL="https://license.nexora.example.com"

# Default Fallback SMTP / Resend (bisa dioverride per perusahaan di Modul 19)
SMTP_HOST=""
SMTP_PORT="587"
SMTP_USER=""
SMTP_PASS=""
SMTP_FROM="no-reply@nexora.example.com"
```

---

## 2. Strategi Testing & QA

### 2.1 Unit & Integration Tests (`vitest`)
Wajib ditulis **bersamaan** dengan implementasi setiap engine domain (TDD untuk logika finansial & stok):

| Fase | Test Suite Wajib (`src/modules/**/*.test.ts`) | Skenario Kritis yang Harus Lulus |
| :---: | :--- | :--- |
| **Phase 1** | `rbac.test.ts`, `numbering.test.ts`, `auth-lockout.test.ts` | User cabang A ditolak saat query cabang B; auto-numbering paralel tidak bentrok; 5x gagal login mengunci akun. |
| **Phase 2** | `mwa-valuation.test.ts`, `uom-conversion.test.ts`, `stock-opname.test.ts` | Moving Weighted Average akurat sampai 4 desimal; pengeluaran stok tidak mengubah avg cost; stok tersedia tidak boleh minus saat reserve/ship. |
| **Phase 3** | `sales-calc.test.ts`, `partial-payment.test.ts` | Diskon item + diskon transaksi + PPN tanpa floating-point drift; alokasi 1 pembayaran ke 3 faktur memperbarui `paid_amount` & status secara atomik. |
| **Phase 4** | `double-entry.test.ts`, `period-lock.test.ts`, `depreciation.test.ts`, `workflow.test.ts` | Jurnal tidak seimbang ditolak; posting di periode `LOCKED` ditolak; Neraca selalu seimbang; Straight-Line & Declining Balance tepat; pembuat dokumen tidak bisa self-approve; delegasi approver tercatat. |
| **Phase 5** | `payroll-bpjs-pph21.test.ts` | Perhitungan BPJS Kes/JHT/JKK/JKM/JP menghormati cap upah; PPh 21 TER A/B/C & rekonsiliasi Desember sesuai tabel. |
| **Phase 6** | `license-ed25519.test.ts`, `webhook-hmac.test.ts` | File lisensi valid lolos offline; payload yang diubah 1 karakter ditolak; melebihi `maxUsers` diblokir; HMAC webhook valid. |

### 2.2 End-to-End Tests (`playwright`)
Dijalankan pada branch Neon staging/test sebelum rilis tiap milestone besar:
1. **Auth & Security Flow**: Login → Setup 2FA → Switch Cabang → Cek menu terbatas sesuai role.
2. **Order-to-Cash Flow**: Buat Quotation → Convert ke SO → Approve → Delivery Order → Sales Invoice → Partial Payment → Verifikasi Jurnal Otomatis di Buku Besar.
3. **Procure-to-Pay Flow**: PR → Approve → PO → Goods Receipt → Verifikasi Kartu Stok & Avg Cost → Purchase Invoice → Payment.
4. **Closing Flow**: Lock periode akuntansi → pastikan transaksi baru di periode tersebut ditolak.

### 2.3 Perintah Verifikasi Standar
```bash
# Guardrail larangan lucide-react
! grep -rn "lucide-react" src/ package.json

# Typecheck, Lint, Unit Test, Production Build
pnpm tsc --noEmit && pnpm lint && pnpm test --run && pnpm build
```

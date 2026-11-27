# Master Implementation Roadmap & Task Checklist — NEXORA ERP

Dokumen ini adalah panduan eksekusi bertahap (*incremental implementation*) dari nol hingga seluruh 21 modul inti + fondasi Modul 22 siap produksi. Setiap fase memiliki **Verification Gate** yang wajib lulus sebelum melanjutkan ke fase berikutnya.

> **Pengingat Wajib**: Baca [docs/constraints.md](./constraints.md) sebelum memulai tugas apa pun — **0 `lucide-react`**, **full shadcn/ui**, **presisi `decimal.js`**, **Anti-AI-Slop Emerald Theme**, dan **kerjakan bertahap 1 fase / 1 slice per iterasi** (jangan buat semua modul sekaligus; selesaikan & verifikasi gate dulu sebelum lanjut).

---

## Phase 0: Foundation, Template Setup & Guardrails
- [x] **0.1** Inisialisasi proyek dengan fondasi starter template `arhamkhnz/next-shadcn-admin-dashboard` (Next.js 16 App Router, TypeScript strict, Tailwind CSS v4, shadcn/ui).
- [x] **0.2** **Hapus `lucide-react` secara total**: 0 `lucide-react` di `src/` & `package.json`, install `@tabler/icons-react`, set `"iconLibrary": "tabler"` di `components.json`, migrasi semua ikon shadcn/ui ke Tabler, dan pasang Biome `noRestrictedImports` + guard di `pnpm lint`.
- [x] **0.3** Terapkan token warna **Emerald / Forest Green + Subtle Gradients** Light & Dark Mode di `src/app/globals.css` dan font (`Plus Jakarta Sans` + `JetBrains Mono` `tabular-nums`) sesuai [docs/style.md](./style.md).
- [x] **0.4** Setup **Neon PostgreSQL** (`@neondatabase/serverless`) + **Drizzle ORM** (`drizzle.config.ts`, `src/db/index.ts`, `.env.example`) + `decimal.js` + `vitest` + `nuqs`.
- [x] **0.5** Bangun komponen shared berbasis shadcn/ui: `<DataTable />` (TanStack Table), `<PageHeader />`, `<StatusBadge />`, `<CurrencyInput />`, `<ConfirmDialog />`, `<AppSidebar />` (Branch Switcher + 5 grup modul), dan Global Command Search (`Ctrl+K`).
- [x] **Gate 0**: 0 `lucide-react`; `pnpm typecheck && pnpm lint && pnpm test --run && pnpm build` lulus 100%.

---

## Phase 1: Core Platform — Auth, RBAC, Company & Dashboard Shell (Modul 1, 2, 3, 19 dasar)
- [x] **1.1** Implementasi skema DB Drizzle (`src/db/schema/core.ts` & `src/db/seed-core.ts`) untuk `companies`, `branches`, `company_bank_accounts`, `document_sequences`, `document_templates`, `users`, `sessions`, `accounts`, `verifications`, `two_factors`, `roles`, `permissions`, `role_permissions`, `user_roles`, `user_branches`, `login_histories`, `audit_logs`.
- [x] **1.2** Setup **Better Auth** (`src/lib/auth.ts`, `src/app/api/auth/[...all]/route.ts`, Email/Password min 10 char, TOTP 2FA, Session 8 jam, Account Lockout 5x/30m) + halaman Login split-panel Forest Emerald (`src/app/(auth)/login/page.tsx`).
- [x] **1.3** Implementasi helper `createProtectedAction`, RBAC 3 tingkat (`module:menu:action`), Multi-Branch Guard (`src/lib/rbac.ts`), dan Race-Safe Auto-Numbering Engine (`src/modules/numbering/service.ts`).
- [x] **1.4** Bangun UI **Modul 2 (Manajemen Perusahaan & Cabang)** di `/company`: Profil & Legalitas NPWP/PKP, Daftar Cabang, Rekening Bank, dan Pratinjau Penomoran Otomatis.
- [x] **1.5** Bangun UI **Modul 3 (Pengguna & Hak Akses)** di `/users`: Daftar Pengguna (`DataTable`), Matriks Role & Permission 3-tingkat, dan Riwayat Login.
- [x] **1.6** Hubungkan rute Phase 1 di Sidebar & Command Search (`Ctrl+K`) serta Dashboard Shell.
- [x] **Gate 1**: 11/11 unit test (RBAC, Branch Isolation, Account Lockout, Auto-Numbering, `decimal.js`) lulus; 0 `lucide-react`; `pnpm typecheck && pnpm lint && pnpm build` hijau.

---

## Phase 2: CRM & Inventory/Warehouse Engine (Modul 4 & 7)
- [x] **2.1** Skema DB (`src/db/schema/crm.ts`) & UI **Modul 4 (CRM)** di `/crm`: Database Pelanggan, Lead, Pemasok, Kategori, Daftar Blokir (Blacklist), Batas Kredit (`CurrencyInput`), Jadwal Follow-up, dan Evaluasi.
- [x] **2.2** Skema DB (`src/db/schema/inventory.ts`) **Modul 7 (Persediaan & Gudang)**: Produk & Jasa, Kategori, Varian, SKU/Barcode, UoM & Konversi Satuan, Multi-Gudang, `stock_balances` (Available/Reserved/Damaged/Quarantined), `stock_movements` (immutable), `stock_transfers`, `stock_opnames`.
- [x] **2.3** Implementasi **Inventory Valuation Engine (Moving Weighted Average)** di `src/modules/inventory/valuation.ts` dengan `decimal.js`, konversi satuan, pencegahan stok minus, stock opname variance, dan rekomendasi reorder.
- [x] **2.4** Bangun UI **Modul 7 (Persediaan & Gudang)** di `/inventory`: KPI Valuasi MWA, Katalog & Saldo Stok, Mutasi & Kartu Stok live MWA, serta Lembar Kerja Stock Opname.
- [x] **Gate 2**: 16/16 unit test (termasuk 5/5 MWA, UoM, Opname, Reorder) lulus; 0 `lucide-react`; `pnpm typecheck && pnpm lint && pnpm build` hijau.

---

## Phase 3: Commercial Cycle — Sales & Purchasing (Modul 5 & 6)
- [x] **3.1** Skema DB (`src/db/schema/sales.ts`) & UI **Modul 5 (Penjualan)** di `/sales`: Quotation, Sales Order, Delivery Order, Faktur Penjualan (diskon item/transaksi + PPN 11%), Recurring Invoice, Sales Return, dan Tenaga Penjual.
- [x] **3.2** Engine Komersial & Partial Payment (`src/modules/commercial/calculator.ts`): kalkulasi DPP/PPN/PPh 23 presisi `decimal.js`, alokasi pembayaran sebagian (*partial*) ke multi-faktur FIFO, dan kalkulasi komisi sales.
- [x] **3.3** Skema DB (`src/db/schema/purchasing.ts`) & UI **Modul 6 (Pembelian)** di `/purchasing`: Purchase Requisition (PR), Matriks Perbandingan Penawaran Pemasok (RFQ), Purchase Order (PO + PPN Masukan & PPh 23), Goods Receipt (GR), dan Faktur Pembelian.
- [x] **3.4** Hubungkan rute `/sales` & `/purchasing` di Sidebar, Topbar Breadcrumb, dan Command Search (`Ctrl+K`).
- [x] **Gate 3**: 19/19 unit test (termasuk diskon/PPN/PPh 23, partial payment multi-faktur, komisi sales) lulus; 0 `lucide-react`; `pnpm typecheck && pnpm lint && pnpm build` hijau.

---

## Phase 4: Accounting, Finance, Tax, Workflow, Expenses & Budgets (Modul 8, 9, 14, 15, 16)
- [x] **4.1** Skema DB (`src/db/schema/accounting.ts` & `src/db/schema/finance-ops.ts`) dan **Double-Entry & Auto-Journal Engine** (`src/modules/accounting/engine.ts`): COA SAK EMKM, Period Lock, validasi `SUM(debit) === SUM(credit)`, Auto-Journal Sales Invoice, penyusutan Aset Tetap (Garis Lurus & Saldo Menurun), cek Neraca Seimbang, dan Budget Variance.
- [x] **4.2** **Approval Workflow Engine** (`src/modules/workflow/engine.ts`): aturan bertingkat per batas nominal, Segregation of Duties (larangan self-approval), dan delegasi approver.
- [x] **4.3** Bangun UI **Modul 8 (Akuntansi, AR/AP Aging, Kas/Bank, Laporan Keuangan SAK EMKM, Aset Tetap)** di `/accounting` (+ sub-rute `/receivables`, `/cash-bank`, `/statements`, `/fixed-assets`).
- [x] **4.4** Bangun UI **Modul 9 (Manajemen Pajak)** di `/tax`, **Modul 14 (Workflow & Persetujuan)** di `/approvals` & `/approvals/rules`, **Modul 15 (Pengeluaran & Petty Cash)** di `/expenses`, dan **Modul 16 (Anggaran)** di `/budgets`.
- [x] **Gate 4**: 25/25 unit test (termasuk Double-Entry, Period Lock, Penyusutan, Neraca, Budget Variance, Approval & Delegasi) lulus; 0 `lucide-react`; `pnpm typecheck && pnpm lint && pnpm build` hijau (20 routes).

---

## Phase 5: HRM, Projects, Documents & Operational Assets (Modul 10, 11, 12, 13)
- [x] **5.1** Skema DB (`src/db/schema/hrm.ts` & `src/db/schema/operations.ts`): Karyawan, Departemen, Kehadiran GPS/QR, Cuti, Payroll Runs, Proyek & Tugas, Dokumen & Kontrak berversi, dan Aset Operasional (terhubung ke Aset Tetap).
- [x] **5.2** **Indonesian Payroll Engine** (`src/modules/hrm/payroll.ts` & `payroll.test.ts`): kalkulasi presisi `decimal.js` untuk BPJS Kesehatan (cap Rp 12 Jt), BPJS TK (JHT, JKK, JKM, JP cap), PPh 21 TER Kategori A/B/C (PP 58/2023), Take-Home Pay, dan Auto-Journal Payroll seimbang.
- [x] **5.3** Bangun UI **Modul 10 (HRM & Payroll)** di `/hrm` (termasuk Simulasi Slip Gaji live BPJS & PPh 21 TER + log kehadiran GPS/QR).
- [x] **5.4** Bangun UI **Modul 11 (Manajemen Proyek)** di `/projects`, **Modul 12 (Manajemen Dokumen & Kontrak)** di `/documents`, dan **Modul 13 (Aset Operasional)** di `/assets`.
- [x] **Gate 5**: 28/28 unit test (termasuk BPJS caps, PPh 21 TER, & Auto-Journal Payroll seimbang) lulus; 0 `lucide-react`; `pnpm typecheck && pnpm lint && pnpm build` hijau (24 routes).

---

## Phase 6: Reporting, Notifications, System Admin, Licensing & API (Modul 17, 18, 19, 20, 21)
- [x] **6.1** Skema DB (`src/db/schema/platform.ts`): `notifications`, `system_settings`, `backup_jobs`, `license_activations`, `api_keys`, `webhooks`.
- [x] **6.2** **Ed25519 Licensing Engine** (`src/modules/licensing/ed25519.ts` & `ed25519.test.ts`): verifikasi tanda tangan kriptografi online/offline, installation fingerprint, batas user, grace period 14 hari, mode Read-Only, dan feature gating per edisi.
- [x] **6.3** **Webhook HMAC-SHA256 & API Key SHA-256** (`src/modules/integrations/webhook.ts` & `webhook.test.ts`) + Public REST API `/api/v1/health`.
- [x] **6.4** Bangun UI **Modul 17–21**: `/reports` (Profitabilitas Produk & Jadwal Laporan PDF/XLSX), `/notifications` (In-App/Email/WA), `/settings` (Admin Sistem, SMTP, Backup Neon, Maintenance Mode), `/settings/license` (Lisensi Ed25519), dan `/settings/api-keys` (API Keys & Webhooks).
- [x] **Gate 6**: 32/32 unit test (10 test suites) lulus; 0 `lucide-react` di 109 file; `pnpm typecheck && pnpm lint && pnpm build` hijau (**30 routes — 100% dari 21 modul inti aktif**).

---

## Phase 7: Hardening, Performance & Production Readiness
- [ ] **7.1** Load testing query berat (Buku Besar, Neraca Saldo, Kartu Stok 100k+ baris) pada Neon PostgreSQL dan optimasi index.
- [ ] **7.2** Audit aksesibilitas WCAG 2.2 AA (Light & Dark Mode Emerald) dan audit Anti-AI-Slop penuh pada seluruh halaman.
- [ ] **7.3** Penyiapan seeder data demo (COA standar UKM Indonesia, tarif PPN/PPh, contoh cabang & role default).

---

## Phase 8: Pengembangan Berikutnya (Modul 22 — Post-V1 Roadmap)
- [ ] **8.1** Point of Sale (POS) dengan mode offline-capable & sinkronisasi stok/jurnal.
- [ ] **8.2** Manajemen Manufaktur: Bill of Materials (BOM), Work Order Produksi, MRP.
- [ ] **8.3** Multi-Cabang Lanjutan & Multi-Perusahaan (Konsolidasi Laporan Keuangan Grup).
- [ ] **8.4** Integrasi E-Commerce & Marketplace Indonesia (Tokopedia, Shopee, TikTok Shop).
- [ ] **8.5** Manajemen Armada (*Fleet*) & Pemeliharaan Mesin.
- [ ] **8.6** CRM Lanjutan, Business Intelligence (BI), Visual Workflow Builder, dan Asisten AI Analisis Bisnis.

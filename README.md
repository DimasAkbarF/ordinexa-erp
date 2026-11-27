# NEXORA ERP (`ordinexa-erp`)

> **Sistem Enterprise Resource Planning (ERP) modular untuk UKM Indonesia lintas industri** — mencakup 21 modul operasional & keuangan inti, akuntansi *Double-Entry* standar SAK EMKM, valuasi persediaan *Moving Weighted Average*, kepatuhan pajak & payroll Indonesia (PPN, PPh 21 TER, PPh 23, BPJS), serta verifikasi lisensi kriptografi **Ed25519**.

---

## Ringkasan Teknis

| Lapisan | Teknologi |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router, RSC, Turbopack), React 19, TypeScript (`strict`) |
| **UI & Design System** | Tailwind CSS v4 (OKLCH Emerald / Forest Green), 100% **shadcn/ui**, **`@tabler/icons-react`** (*Zero `lucide-react`*) |
| **Data Table & Charts** | TanStack Table v8, Recharts v3 (lazy-loaded), `nuqs` URL state |
| **Database & ORM** | **Drizzle ORM** dengan **Dual-Driver Otomatis** (`@neondatabase/serverless` untuk Neon Production + `pg` Pool untuk PostgreSQL TCP / InstaBox / Docker) — **75 tabel relasional** |
| **Auth & Security** | Better Auth (TOTP 2FA, Session 8 jam, Account Lockout 5×/30m), RBAC 3-tingkat (`module:menu:action`), Multi-Branch Isolation, Audit Log Immutable |
| **Financial Safety** | `decimal.js` (28 digit presisi, `ROUND_HALF_UP`) + PostgreSQL `NUMERIC(18,2)` / `NUMERIC(18,4)` |
| **Quality & Testing** | Biome v2 (termasuk guardrail anti-`lucide-react`), Vitest (**34 unit test** di 11 test suites) |

---

## Arsitektur & Engine Inti

```mermaid
flowchart LR
    UI["Next.js App Router\n(RSC + shadcn/ui + Tabler Icons)"] --> GUARD["RBAC 3-Tingkat\n& Multi-Branch Guard"]
    GUARD --> ENG["Domain Engines\n(Double-Entry, MWA, Tax/Payroll,\nWorkflow, Numbering, Ed25519)"]
    ENG --> DB[("PostgreSQL 16\n(Neon Serverless / InstaBox TCP)\n75 Tabel Relasional")]
```

1. **Double-Entry & Auto-Journal Engine** ([src/modules/accounting/engine.ts](./src/modules/accounting/engine.ts)) — Menegakkan invarian `SUM(Debit) === SUM(Credit)`, **Period Lock** (`OPEN`/`LOCKED`/`CLOSED`), penyusutan Aset Tetap (*Straight-Line* & *Declining Balance*), verifikasi keseimbangan Neraca (`Aset = Liabilitas + Ekuitas`), dan analisis *Budget vs Actual*.
2. **Inventory Valuation Engine (MWA)** ([src/modules/inventory/valuation.ts](./src/modules/inventory/valuation.ts)) — Rekomputasi *Moving Weighted Average* presisi 4 desimal, pencegahan stok minus, konversi satuan bertingkat, selisih *Stock Opname*, dan rekomendasi *Reorder Point*.
3. **Commercial & Partial Payment Engine** ([src/modules/commercial/calculator.ts](./src/modules/commercial/calculator.ts)) — Diskon per item & transaksi, PPN 11% configurable, potongan PPh 23, alokasi *partial payment* ke multi-faktur FIFO, dan kalkulasi komisi sales.
4. **Indonesian Payroll Engine** ([src/modules/hrm/payroll.ts](./src/modules/hrm/payroll.ts)) — BPJS Kesehatan (cap Rp 12 Jt), BPJS Ketenagakerjaan (JHT, JKK, JKM, JP cap), **PPh 21 TER** Kategori A/B/C (PP 58/2023), Take-Home Pay, dan Auto-Journal Payroll seimbang.
5. **Approval Workflow Engine** ([src/modules/workflow/engine.ts](./src/modules/workflow/engine.ts)) — Persetujuan bertingkat per batas nominal, *Segregation of Duties* (larangan self-approval), dan delegasi approver sementara.
6. **Ed25519 Licensing & Webhook HMAC-SHA256** ([src/modules/licensing/ed25519.ts](./src/modules/licensing/ed25519.ts), [src/modules/integrations/webhook.ts](./src/modules/integrations/webhook.ts)) — Verifikasi lisensi online/offline dengan grace period 14 hari + mode Read-Only, SHA-256 API Key hashing, dan *constant-time* HMAC-SHA256 webhook verification.

---

## Cakupan 21 Modul Inti (30 Rute Aktif)

| Kelompok | Modul & Rute Utama |
| :--- | :--- |
| **Utama** | Dashboard Eksekutif (`/`), Approval Inbox (`/approvals`), Notifikasi (`/notifications`), Login & 2FA (`/login`) |
| **Komersial & Gudang** | CRM & Relasi (`/crm`), Penjualan (`/sales`), Pembelian (`/purchasing`), Persediaan & Gudang (`/inventory`) |
| **Keuangan & Pajak** | Akuntansi Umum (`/accounting`), Piutang & Utang (`/accounting/receivables`), Kas & Bank (`/accounting/cash-bank`), Laporan Keuangan (`/accounting/statements`), Aset Tetap (`/accounting/fixed-assets`), Pajak (`/tax`), Pengeluaran (`/expenses`), Anggaran (`/budgets`) |
| **SDM & Operasional** | HRM & Payroll (`/hrm`), Manajemen Proyek (`/projects`), Manajemen Dokumen (`/documents`), Aset Operasional (`/assets`), Reporting & Analytics (`/reports`) |
| **Sistem & Integrasi** | Perusahaan & Cabang (`/company`), Pengguna & RBAC (`/users`), Alur Persetujuan (`/approvals/rules`), Admin Sistem (`/settings`), Lisensi Ed25519 (`/settings/license`), Public REST API & Webhook (`/settings/api-keys`, `/api/v1/health`) |

---

## Menjalankan Secara Lokal

### 1. Prasyarat
- Node.js 20+ (direkomendasikan 22/26) dan `pnpm`
- Database PostgreSQL 16 (mendukung **Neon PostgreSQL** maupun **PostgreSQL TCP di InstaBox / Docker**)

### 2. Instalasi & Konfigurasi Environment
```bash
git clone https://github.com/DimasAkbarF/ordinexa-erp.git
cd ordinexa-erp
pnpm install
cp .env.example .env.local
```

Isi `DATABASE_URL`, `DIRECT_DATABASE_URL`, `BETTER_AUTH_SECRET`, dan `ENCRYPTION_KEY` di `.env.local`:
- **Neon PostgreSQL (Production)**: gunakan URL `*.neon.tech` — aplikasi otomatis memakai driver `drizzle-orm/neon-http`.
- **InstaBox / Docker (Development)**: jalankan `docker compose -f docker-compose.instabox.yml up -d` — aplikasi otomatis memakai driver `drizzle-orm/node-postgres`.

### 3. Push Skema (75 Tabel) & Seed Data Awal
```bash
pnpm db:push
pnpm tsx src/db/seed-core.ts
```

### 4. Jalankan Development Server
```bash
pnpm dev
```
Buka `http://localhost:3000`.

---

## Skrip & Quality Gates

```bash
pnpm typecheck      # TypeScript strict check (tsc --noEmit)
pnpm lint           # Biome lint + guard otomatis ZERO lucide-react
pnpm test --run     # 34 unit test Vitest (finansial, MWA, payroll, RBAC, Ed25519, webhook)
pnpm build          # Production build Next.js 16 (Turbopack)
pnpm db:studio      # Drizzle Studio untuk inspeksi 75 tabel PostgreSQL
```

---

## Struktur Direktori

```text
ordinexa-erp/
├── docs/                  # 12 dokumen arsitektur, PRD, ERD, aturan bisnis & roadmap
├── scripts/               # Utilitas operasional (auto-reconnect InstaBox DB tunnel)
├── src/
│   ├── app/               # Next.js App Router ((auth), (dashboard), api/auth, api/v1)
│   ├── components/        # 100% shadcn/ui (ui/), layout shell, shared ERP, & workspaces
│   ├── config/            # Konfigurasi navigasi 5 grup & metadata modul
│   ├── db/                # Dual-Driver Drizzle client, 10 skema domain, & seeder
│   ├── lib/               # Auth, RBAC guard, decimal.js helpers, IDR/date formatters
│   └── modules/           # Domain engines (accounting, inventory, commercial, hrm, workflow, numbering, licensing, integrations)
├── AGENTS.md              # Kontrak aturan wajib bagi developer & AI agent
├── biome.json             # Formatter, linter & larangan impor lucide-react
└── docker-compose.instabox.yml
```

---

## Indeks Dokumentasi Lengkap

| Dokumen | Deskripsi |
| :--- | :--- |
| [AGENTS.md](./AGENTS.md) | Aturan wajib root untuk setiap developer & AI agent. |
| [docs/constraints.md](./docs/constraints.md) | Larangan mutlak (`0 lucide-react`, full shadcn/ui, Anti-AI-Slop, financial safety). |
| [docs/prd.md](./docs/prd.md) | Product Requirements Document (seluruh 21 modul inti + Modul 22 roadmap). |
| [docs/business-rules.md](./docs/business-rules.md) | State machine dokumen, Default COA SAK EMKM Indonesia, PPN/BPJS/PTKP/PPh 21 TER. |
| [docs/style.md](./docs/style.md) | Design System Emerald/Forest Green (OKLCH Light/Dark) & Anti-AI-Slop checklist. |
| [docs/navigation.md](./docs/navigation.md) | Peta Sidebar, URL Route 21 modul, dan Matriks 10 Default RBAC Roles. |
| [docs/techstack.md](./docs/techstack.md) | Tech Stack resmi, integrasi, dan larangan dependensi. |
| [docs/architecture.md](./docs/architecture.md) | Modular Monolith & rancangan 5 Core Domain Engines. |
| [docs/db.md](./docs/db.md) | Skema relasional PostgreSQL, ERD Mermaid, dan strategi indexing/backup. |
| [docs/api.md](./docs/api.md) | Protected Server Actions, Public REST API `/api/v1/*`, Webhook & Impor/Ekspor. |
| [docs/security.md](./docs/security.md) | OWASP Top 10, RBAC+Branch ABAC, 2FA TOTP, Audit Trail, & Lisensi Ed25519. |
| [docs/env-and-testing.md](./docs/env-and-testing.md) | Kontrak `.env` & strategi Vitest/Playwright. |
| [docs/task.md](./docs/task.md) | Master roadmap bertahap Phase 0–Phase 8. |

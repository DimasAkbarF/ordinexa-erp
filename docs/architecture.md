# System Architecture — NEXORA ERP

NEXORA ERP dirancang dengan pola **Modular Monolith** di atas Next.js App Router dan Neon PostgreSQL. Pendekatan ini menjaga kecepatan pengembangan dan konsistensi transaksi ACID (krusial untuk akuntansi & stok), sambil tetap memisahkan batas antar domain agar mudah diuji dan dikembangkan ke Modul 22.

---

## 1. High-Level Architecture

```mermaid
flowchart TB
    subgraph Client["Browser / Client"]
        UI["Next.js App Router UI\n(shadcn/ui + Tabler Icons + TanStack Table)"]
    end

    subgraph NextServer["Next.js Server Runtime"]
        MW["Middleware / Proxy\n(Session, Maintenance Mode, License Check)"]
        RSC["Server Components\n(Direct Drizzle Read Queries)"]
        SA["Server Actions\n(Zod -> RBAC -> Branch Guard -> Domain Service)"]
        API["Public REST API (/api/v1/*)\n(API Key Auth + Rate Limit)"]
        WH["Webhook & Cron Handlers\n(Recurring, Reminders, Settlement)"]
    end

    subgraph CoreEngines["Core Domain Engines (src/modules/*)"]
        E_ACC["Double-Entry & Auto-Journal Engine"]
        E_INV["Inventory Valuation Engine (MWA)"]
        E_WF["Approval Workflow Engine"]
        E_NUM["Auto-Numbering Engine"]
        E_TAX["Tax & Payroll Engine (PPN/PPh21/BPJS)"]
        E_LIC["Ed25519 License Engine"]
    end

    subgraph Infra["Infrastructure & External"]
        NEON[("Neon PostgreSQL\n(Pooled + Direct)")]
        R2["Object Storage (R2 / Blob)\nDokumen & Bukti Struk"]
        EXT["External Adapters\n(SMTP, WhatsApp, Midtrans/Xendit)"]
    end

    UI --> MW
    MW --> RSC
    MW --> SA
    API --> CoreEngines
    SA --> CoreEngines
    WH --> CoreEngines
    RSC --> NEON
    CoreEngines --> NEON
    CoreEngines --> R2
    CoreEngines --> EXT
```

---

## 2. Struktur Folder Proyek (Modular Monolith)

```text
ordinexa-erp/
├── docs/                          # Seluruh dokumen arsitektur & spesifikasi
├── drizzle/                       # File migrasi SQL hasil drizzle-kit
├── public/                        # Aset statis minimal
├── src/
│   ├── app/
│   │   ├── (auth)/                # Login, 2FA verify, Reset password, License activation
│   │   ├── (dashboard)/           # Protected ERP shell (Sidebar + Topbar + Branch Switcher)
│   │   │   ├── page.tsx           # Modul 1: Dashboard
│   │   │   ├── company/           # Modul 2: Perusahaan & Cabang
│   │   │   ├── users/             # Modul 3: User, Role, Permission
│   │   │   ├── crm/               # Modul 4: Pelanggan, Lead, Pemasok
│   │   │   ├── sales/             # Modul 5: Penjualan
│   │   │   ├── purchasing/        # Modul 6: Pembelian
│   │   │   ├── inventory/         # Modul 7: Persediaan & Gudang
│   │   │   ├── accounting/        # Modul 8: COA, Jurnal, AR/AP, Kas/Bank, Laporan, Aset Tetap
│   │   │   ├── tax/               # Modul 9: Pajak (PPN/PPh/NSFP)
│   │   │   ├── hrm/               # Modul 10: Karyawan, Absensi, Cuti, Payroll, KPI
│   │   │   ├── projects/          # Modul 11: Proyek
│   │   │   ├── documents/         # Modul 12: Manajemen Dokumen
│   │   │   ├── assets/            # Modul 13: Aset Operasional
│   │   │   ├── approvals/         # Modul 14: Approval Inbox & Rules
│   │   │   ├── expenses/          # Modul 15: Pengeluaran & Petty Cash
│   │   │   ├── budgets/           # Modul 16: Anggaran
│   │   │   ├── reports/           # Modul 17: Reporting & Custom Builder
│   │   │   ├── notifications/     # Modul 18: Notifikasi & Preferensi
│   │   │   ├── settings/          # Modul 19, 20, 21: Admin Sistem, Lisensi, Integrasi/API
│   │   ├── api/
│   │   │   ├── auth/[...all]/     # Better Auth handler
│   │   │   ├── v1/                # Public REST API (Modul 21)
│   │   │   ├── webhooks/          # Inbound Payment Gateway / WA webhooks
│   │   │   ├── cron/              # Scheduled jobs (recurring, reminder, backup)
│   │   │   └── export/            # PDF / XLSX / CSV streaming endpoints
│   ├── components/
│   │   ├── ui/                    # 100% shadcn/ui components (Tabler icons only)
│   │   ├── shared/                # Reusable DataTable, PageHeader, CurrencyInput, StatusBadge
│   │   └── layout/                # AppSidebar, Topbar, BranchSwitcher, CommandSearch
│   ├── db/
│   │   ├── index.ts               # Neon + Drizzle client (pooled & direct)
│   │   └── schema/                # Skema Drizzle dipisah per domain (core.ts, sales.ts, dst.)
│   ├── lib/
│   │   ├── auth.ts                # Konfigurasi Better Auth + 2FA + Lockout
│   │   ├── rbac.ts                # Permission checker & branch guard
│   │   ├── decimal.ts             # Helper decimal.js untuk uang & qty
│   │   ├── audit.ts               # Immutable audit logger
│   │   └── format.ts              # Format IDR, tanggal Indonesia, NPWP
│   └── modules/                   # Domain Services, Actions, Validators (per modul)
│       ├── accounting/            # Auto-journal engine, ledger, closing, depreciation
│       ├── inventory/             # Moving weighted average, stock card, batch/serial
│       ├── workflow/              # Approval state machine & delegation
│       ├── numbering/             # Race-safe document numbering
│       ├── tax/                   # PPN, PPh 21/23, NSFP
│       ├── hrm/                   # Payroll, BPJS, PPh 21 TER, attendance
│       ├── licensing/             # Ed25519 verification & feature gating
│       └── integrations/          # Email, WhatsApp, Payment Gateway, Webhook dispatcher
├── components.json                # shadcn/ui config ("iconLibrary": "tabler")
├── drizzle.config.ts
└── eslint.config.mjs              # Termasuk larangan lucide-react
```

---

## 3. Lima Engine Inti (Core Domain Engines)

### 3.1 Auto-Journal & Double-Entry Engine (Modul 8)
Seluruh modul operasional **tidak menulis langsung** ke tabel `journal_entries`, melainkan memanggil `AccountingEngine.postJournal(tx, payload)` di dalam transaksi database Drizzle yang sama (`db.transaction`).

```mermaid
flowchart LR
    SRC["Sumber Transaksi\n(Sales Invoice, Purchase Invoice,\nGoods Receipt, Payment, Payroll,\nExpense, Depreciation)"] --> MAP["Account Mapping Resolver\n(Company Default + Item/Category COA)"]
    MAP --> LOCK{"Cek Periode\nAkuntansi"}
    LOCK -- "LOCKED / CLOSED" --> ERR["Reject Transaction\n(Rollback ACID)"]
    LOCK -- "OPEN" --> BAL{"Cek Invarian\nSUM(Debit) == SUM(Credit)\n& >= 2 baris"}
    BAL -- "Tidak Seimbang" --> ERR
    BAL -- "Seimbang" --> POST["Insert journal_entries (POSTED)\n+ journal_lines\n+ audit_logs"]
```

**Contoh Pemetaan Auto-Journal Utama**:
- **Sales Invoice (Kredit + PPN)**: Debit `Piutang Usaha` | Kredit `Pendapatan Penjualan` + Kredit `PPN Keluaran`. (Jika barang persediaan saat DO/Invoice: Debit `HPP (COGS)` | Kredit `Persediaan Barang`).
- **Purchase Invoice (Kredit + PPN)**: Debit `Persediaan / Beban` + Debit `PPN Masukan` | Kredit `Utang Usaha` (dan Kredit `Utang PPh 23` jika kena potong).
- **Penerimaan Pembayaran Piutang**: Debit `Kas/Bank` | Kredit `Piutang Usaha`.
- **Payroll Bulanan**: Debit `Beban Gaji` + Debit `Beban BPJS Perusahaan` | Kredit `Utang Gaji`, Kredit `Utang PPh 21`, Kredit `Utang BPJS`.
- **Penyusutan Aset Tetap**: Debit `Beban Penyusutan` | Kredit `Akumulasi Penyusutan`.

### 3.2 Inventory Valuation Engine — Moving Weighted Average (Modul 7)
Setiap mutasi stok (`IN`, `OUT`, `ADJUSTMENT`, `TRANSFER_IN`, `TRANSFER_OUT`, `OPNAME`) dicatat ke tabel ledger `stock_movements` (append-only) dan memperbarui saldo `stock_balances` dalam satu transaksi ACID dengan row-level lock (`SELECT ... FOR UPDATE`).

**Rumus Moving Weighted Average (dieksekusi memakai `decimal.js`)**:
- Saat **Penerimaan Stok** (`qty_in`, `unit_cost_in`):
  $$\text{NewAvgCost} = \frac{(\text{CurrentQty} \times \text{CurrentAvgCost}) + (\text{qty\_in} \times \text{unit\_cost\_in})}{\text{CurrentQty} + \text{qty\_in}}$$
- Saat **Pengeluaran Stok** (`qty_out`):
  - Nilai HPP keluar = $\text{qty\_out} \times \text{CurrentAvgCost}$ (rata-rata tidak berubah saat barang keluar).
- Pemisahan bucket stok: `qty_available`, `qty_reserved` (saat Sales Order disetujui), `qty_damaged`, `qty_quarantined`.

### 3.3 Approval Workflow Engine (Modul 14)
Mendukung persetujuan bertingkat berdasarkan `(company_id, module, min_amount, max_amount, branch_id)`.

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> PENDING_APPROVAL: Submit (jika kena aturan approval)
    DRAFT --> APPROVED: Submit (jika di bawah batas / auto-approve)
    PENDING_APPROVAL --> PENDING_APPROVAL: Level N Approved (masih ada Level N+1)
    PENDING_APPROVAL --> APPROVED: Final Level Approved
    PENDING_APPROVAL --> REJECTED: Rejected oleh Approver
    REJECTED --> DRAFT: Revisi oleh Pembuat
    APPROVED --> POSTED: Eksekusi / Posting Transaksi
    POSTED --> VOID: Pembatalan (dengan Jurnal Pembalik)
```

- **Delegasi**: Jika approver utama memiliki delegasi aktif pada rentang tanggal saat ini, sistem otomatis menerima tindakan dari delegasi dan mencatat `acted_on_behalf_of`.
- **Segregation of Duties**: Pembuat dokumen (`created_by`) secara default tidak dapat menyetujui dokumennya sendiri kecuali role Super Admin pada konfigurasi khusus.

### 3.4 Race-Safe Auto-Numbering Engine (Modul 2)
Format penomoran dapat dikonfigurasi per jenis dokumen (`INV`, `SO`, `PO`, `DO`, `JV`, `PR`, dll), contoh: `INV/{BRANCH}/{YYYY}/{MM}/{SEQ:5}`.
- Menggunakan tabel `document_sequences` dengan `INSERT ... ON CONFLICT DO UPDATE SET last_number = last_number + 1 RETURNING last_number` di dalam transaksi agar **tidak pernah terjadi nomor duplikat** meski ada request bersamaan.

### 3.5 Multi-Branch Data Isolation (Modul 2 & 3)
- Setiap pengguna memiliki daftar cabang yang diizinkan (`user_branches`) serta `active_branch_id` di sesi (atau mode `ALL_ALLOWED_BRANCHES` untuk Direktur/Owner).
- Helper `getScopedContext()` membaca session server dan mengembalikan `{ userId, companyId, allowedBranchIds, activeBranchId, permissions }`.
- Semua query Drizzle pada modul operasional wajib menyaring `.where(and(eq(tbl.companyId, ctx.companyId), inArray(tbl.branchId, ctx.targetBranchIds)))`.

---

## 4. Strategi Caching & Performa

- **Transaksi & Ledger**: Selalu dibaca langsung (no stale cache) agar saldo kas, piutang, dan stok selalu akurat.
- **Master Data & Konfigurasi** (COA tree, daftar cabang, tarif pajak, hak akses role): Di-cache per `companyId` dengan invalidasi tag (`revalidateTag`) setiap kali ada mutasi.
- **Dashboard & Laporan Berat**: Menggunakan query SQL agregasi terindeks di Neon; untuk laporan periodik besar disediakan ekspor asinkron.

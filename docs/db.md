# Database Schema & ERD Design (Neon PostgreSQL) — NEXORA ERP

Dokumen ini merancang arsitektur database relasional **Neon PostgreSQL** dengan **Drizzle ORM** untuk seluruh 21 modul inti NEXORA ERP.

---

## 1. Konvensi Global Database

1. **Primary Key**: `uuid` (UUIDv7 untuk urutan kronologis & efisiensi B-Tree index).
2. **Presisi Angka**:
   - Nilai uang (subtotal, pajak, total, debit, kredit, saldo, gaji): `NUMERIC(18, 2) NOT NULL DEFAULT 0`
   - Kuantitas, rasio konversi satuan, dan harga satuan/avg cost: `NUMERIC(18, 4) NOT NULL DEFAULT 0`
   - Persentase (diskon, tarif pajak, PPh, BPJS): `NUMERIC(7, 4) NOT NULL DEFAULT 0`
3. **Timestamp**: Semua kolom waktu menggunakan `TIMESTAMPTZ NOT NULL DEFAULT NOW()`.
4. **Scoping & Audit Columns**:
   - Seluruh tabel domain membawa `company_id UUID NOT NULL` (dan `branch_id UUID` untuk tabel operasional).
   - Kolom standar: `created_at`, `updated_at`, `created_by`, `updated_by`.
   - Master data memakai `deleted_at TIMESTAMPTZ NULL` (soft-delete). Tabel ledger (`journal_entries`, `journal_lines`, `stock_movements`, `audit_logs`) bersifat **immutable (append-only)**.
5. **Koneksi Neon**:
   - Runtime app (`DATABASE_URL`): menggunakan **Neon Pooled Connection** (`-pooler` hostname) via `@neondatabase/serverless`.
   - Migrasi `drizzle-kit` & backup (`DIRECT_DATABASE_URL`): menggunakan **Neon Direct Connection**.

---

## 2. Diagram ERD Relasi Inti

### 2.1 Core Platform, RBAC, CRM & Commercial
```mermaid
erDiagram
    companies ||--o{ branches : has
    companies ||--o{ users : employs
    users }o--o{ roles : assigned
    roles }o--o{ permissions : grants
    users }o--o{ branches : scoped_to
    companies ||--o{ partners : manages
    partners ||--o{ sales_orders : places
    sales_orders ||--o{ delivery_orders : ships
    sales_orders ||--o{ sales_invoices : bills
    partners ||--o{ purchase_orders : supplies
    purchase_orders ||--o{ goods_receipts : receives
    purchase_orders ||--o{ purchase_invoices : invoices
```

### 2.2 Inventory, Double-Entry Accounting & Tax
```mermaid
erDiagram
    products ||--o{ product_variants : has
    products ||--o{ product_uoms : converts
    warehouses ||--o{ stock_balances : holds
    products ||--o{ stock_balances : tracked_in
    products ||--o{ stock_movements : ledger
    chart_of_accounts ||--o{ journal_lines : booked_to
    journal_entries ||--|{ journal_lines : contains
    accounting_periods ||--o{ journal_entries : governs
    tax_rates ||--o{ tax_transactions : applies_to
    fixed_assets ||--o{ asset_depreciations : schedules
```

---

## 3. Skema Tabel per Domain (21 Modul)

### 3.1 Perusahaan, Cabang & Penomoran (Modul 2)
- `companies`: `id`, `name`, `legal_name`, `logo_url`, `npwp`, `is_pkp`, `pkp_number`, `address`, `phone`, `email`, `base_currency` (`IDR`), `timezone` (`Asia/Jakarta`), `fiscal_year_start_month` (`1`), `settings_json`.
- `branches`: `id`, `company_id`, `code`, `name`, `address`, `phone`, `is_headquarters`, `is_active`.
- `company_bank_accounts`: `id`, `company_id`, `branch_id`, `coa_id`, `bank_name`, `account_number`, `account_holder`, `currency`, `is_active`.
- `document_sequences`: `id`, `company_id`, `branch_id`, `doc_type` (`INV`, `SO`, `PO`, `DO`, `JV`, `PR`, dll), `prefix`, `pattern`, `period_key` (`2026-11`), `last_number` (UNIQUE pada `company_id, branch_id, doc_type, period_key`).
- `document_templates`: `id`, `company_id`, `doc_type`, `name`, `header_html`, `footer_notes`, `terms_conditions`, `is_default`.

### 3.2 Pengguna, RBAC & Sesi (Modul 3 — Better Auth + Extension)
- `users`: `id`, `company_id`, `name`, `email` (UNIQUE), `password_hash`, `is_active`, `failed_login_attempts`, `locked_until`, `two_factor_enabled`, `two_factor_secret_enc`, `two_factor_recovery_codes_enc`, `last_login_at`.
- `sessions`: `id`, `user_id`, `active_branch_id`, `token_hash`, `ip_address`, `user_agent`, `expires_at`, `revoked_at`.
- `roles`: `id`, `company_id`, `name`, `description`, `is_system`.
- `permissions`: `id`, `module`, `menu`, `action` (`view|create|edit|delete|approve|export|print`).
- `role_permissions`: `role_id`, `permission_id` (PK komposit).
- `user_roles`: `user_id`, `role_id`.
- `user_branches`: `user_id`, `branch_id` (membatasi akses cabang).
- `login_histories`: `id`, `user_id`, `email_attempted`, `ip_address`, `user_agent`, `status` (`SUCCESS|FAILED|LOCKED|2FA_FAILED`), `created_at`.

### 3.3 CRM & Manajemen Relasi (Modul 4)
- `partners`: `id`, `company_id`, `branch_id`, `code`, `type` (`CUSTOMER|LEAD|SUPPLIER|BOTH`), `category_id`, `name`, `npwp`, `email`, `phone`, `billing_address`, `shipping_address`, `credit_limit`, `payment_term_days`, `lead_status`, `is_blocked`, `blocked_reason`, `rating_score`, `deleted_at`.
- `partner_categories`: `id`, `company_id`, `type`, `name`, `description`.
- `partner_contacts`: `id`, `partner_id`, `name`, `position`, `email`, `phone`, `is_primary`.
- `crm_activities`: `id`, `company_id`, `partner_id`, `assigned_to`, `activity_type` (`NOTE|CALL|EMAIL|MEETING|FOLLOW_UP`), `subject`, `notes`, `due_at`, `completed_at`, `reminder_sent`.
- `partner_evaluations`: `id`, `company_id`, `partner_id`, `period`, `quality_score`, `delivery_score`, `price_score`, `overall_score`, `notes`.

### 3.4 Persediaan & Gudang (Modul 7)
- `product_categories`: `id`, `company_id`, `parent_id`, `name`, `inventory_coa_id`, `cogs_coa_id`, `sales_coa_id`.
- `units_of_measure`: `id`, `company_id`, `code`, `name`.
- `products`: `id`, `company_id`, `category_id`, `sku` (UNIQUE per company), `barcode`, `name`, `type` (`GOODS|SERVICE`), `base_uom_id`, `sell_price`, `purchase_price`, `min_stock`, `max_stock`, `track_batch`, `track_serial`, `track_expiry`, `is_active`, `deleted_at`.
- `product_variants`: `id`, `product_id`, `sku`, `barcode`, `attributes_json` (warna/ukuran), `sell_price`, `is_active`.
- `product_uom_conversions`: `id`, `product_id`, `from_uom_id`, `to_uom_id`, `conversion_factor` (`NUMERIC(18,4)`).
- `warehouses`: `id`, `company_id`, `branch_id`, `code`, `name`, `address`, `is_active`.
- `stock_balances`: `id`, `company_id`, `warehouse_id`, `product_id`, `variant_id`, `batch_no`, `serial_no`, `expiry_date`, `qty_available`, `qty_reserved`, `qty_damaged`, `qty_quarantined`, `avg_unit_cost` (`NUMERIC(18,4)`).
- `stock_movements` *(immutable)*: `id`, `company_id`, `branch_id`, `warehouse_id`, `product_id`, `variant_id`, `batch_no`, `serial_no`, `movement_type` (`IN|OUT|ADJUSTMENT|TRANSFER_OUT|TRANSFER_IN|OPNAME`), `status_bucket`, `qty_delta`, `unit_cost`, `total_cost`, `avg_cost_after`, `ref_type`, `ref_id`, `moved_at`, `created_by`.
- `stock_transfers` & `stock_transfer_items`: perpindahan antar gudang (`DRAFT|IN_TRANSIT|RECEIVED`).
- `stock_opnames` & `stock_opname_items`: penghitungan fisik (`system_qty`, `counted_qty`, `variance_qty`, `journal_entry_id`).

### 3.5 Penjualan (Modul 5)
- `salespersons`: `id`, `company_id`, `user_id`, `branch_id`, `commission_rate`, `monthly_target`.
- `quotations` & `quotation_items`: penawaran harga (`DRAFT|SENT|ACCEPTED|EXPIRED|CONVERTED`).
- `sales_orders` & `sales_order_items`: pesanan penjualan (`DRAFT|PENDING_APPROVAL|APPROVED|PARTIAL_DELIVERED|DELIVERED|CANCELLED`).
- `delivery_orders` & `delivery_order_items`: surat jalan / pengiriman stok dari gudang.
- `sales_invoices` & `sales_invoice_items`: faktur penjualan (`invoice_no`, `faktur_pajak_no`, `subtotal`, `discount_amount`, `tax_amount`, `total_amount`, `paid_amount`, `due_date`, `status`, `journal_entry_id`).
- `recurring_invoices`: jadwal penagihan berulang (`frequency`, `next_run_date`, `template_payload_json`, `is_active`).
- `sales_returns` & `sales_return_items`: retur penjualan + restock + kredit nota.
- `sales_commissions`: kalkulasi komisi tenaga penjual per faktur lunas/periode.

### 3.6 Pembelian (Modul 6)
- `purchase_requisitions` & `purchase_requisition_items`: PR + status approval.
- `rfqs`, `rfq_vendors`, `rfq_quotes`: permintaan & perbandingan penawaran pemasok.
- `purchase_orders` & `purchase_order_items`: PO + cek sisa anggaran pembelian (`budget_id`).
- `goods_receipts` & `goods_receipt_items`: penerimaan barang ke gudang (memicu MWA cost & stok masuk).
- `purchase_invoices` & `purchase_invoice_items`: faktur pemasok, PPN Masukan, potongan PPh 23, `journal_entry_id`.
- `purchase_returns` & `purchase_return_items`: retur barang ke pemasok.

### 3.7 Akuntansi, AR/AP, Kas/Bank, Aset Tetap & Pajak (Modul 8 & 9)
- `chart_of_accounts`: `id`, `company_id`, `code` (UNIQUE per company), `name`, `type` (`ASSET|LIABILITY|EQUITY|REVENUE|COGS|EXPENSE`), `normal_balance` (`DEBIT|CREDIT`), `parent_id`, `is_header`, `is_system`, `is_active`.
- `accounting_periods`: `id`, `company_id`, `fiscal_year`, `period_month`, `start_date`, `end_date`, `status` (`OPEN|LOCKED|CLOSED`), `closed_at`, `closed_by`.
- `journal_entries` *(immutable saat POSTED)*: `id`, `company_id`, `branch_id`, `journal_no`, `journal_type` (`GENERAL|SALES|PURCHASE|CASH_IN|CASH_OUT|ADJUSTMENT|REVERSING|RECURRING|CLOSING`), `entry_date`, `period_id`, `description`, `source_module`, `source_id`, `status` (`DRAFT|PENDING_APPROVAL|POSTED|REVERSED`), `reversed_by_id`, `created_by`, `approved_by`.
- `journal_lines` *(immutable)*: `id`, `journal_entry_id`, `coa_id`, `partner_id`, `project_id`, `department_id`, `description`, `debit` (`NUMERIC(18,2)`), `credit` (`NUMERIC(18,2)`).
- `payments` & `payment_allocations`: penerimaan piutang (AR) & pembayaran utang (AP), mendukung pembayaran sebagian (*partial*) dan alokasi ke banyak faktur sekaligus.
- `bank_transactions` & `bank_reconciliations`: mutasi kas/bank, transfer antar rekening, hasil impor mutasi rekening, status rekonsiliasi (`UNMATCHED|MATCHED|RECONCILED`).
- `fixed_assets` & `asset_depreciations`: aset tetap, `acquisition_cost`, `salvage_value`, `useful_life_months`, `depreciation_method` (`STRAIGHT_LINE|DECLINING_BALANCE`), jadwal penyusutan bulanan, `disposal_date`, `disposal_amount`, `journal_entry_id`.
- `tax_rates`: `id`, `company_id`, `code` (`PPN_11`, `PPH_23_2`, `PPH_FINAL_05`), `name`, `tax_type` (`PPN|PPH`), `rate`, `input_coa_id`, `output_coa_id`, `is_active`.
- `tax_transactions`: `id`, `company_id`, `branch_id`, `tax_rate_id`, `direction` (`INPUT|OUTPUT`), `faktur_pajak_no`, `tax_date`, `dpp_amount`, `tax_amount`, `partner_id`, `ref_type`, `ref_id`, `is_reconciled`.

### 3.8 HRM & Payroll (Modul 10)
- `departments` & `positions`: struktur organisasi & jabatan.
- `employees`: `id`, `company_id`, `branch_id`, `user_id`, `employee_no`, `full_name`, `nik`, `npwp`, `ptkp_status` (`TK/0`, `K/1`, dll), `bpjs_kes_no`, `bpjs_tk_no`, `department_id`, `position_id`, `employment_status` (`PKWTT|PKWT|INTERN`), `join_date`, `base_salary`, `bank_name`, `bank_account_no`, `emergency_contact_json`, `is_active`.
- `employee_contracts`, `employee_documents`, `employee_histories`: kontrak, arsip dokumen, riwayat mutasi.
- `shifts`, `attendances` (`clock_in`, `clock_out`, `lat`, `lng`, `qr_token`, `late_minutes`, `early_leave_minutes`, `overtime_minutes`), `leave_requests`.
- `payroll_components`, `payroll_runs`, `payroll_items`: komponen gaji/tunjangan/potongan, kalkulasi lembur, BPJS Kes & TK (porsi perusahaan & karyawan), PPh 21, `net_salary`, `journal_entry_id`.
- `performance_reviews`, `employee_kpis`, `employee_trainings`.

### 3.9 Proyek, Dokumen & Aset Operasional (Modul 11, 12, 13)
- `projects`, `project_members`, `project_milestones`, `project_tasks`, `project_task_comments`, `project_costs`.
- `documents`, `document_versions`, `document_permissions`, `contracts` (`start_date`, `end_date`, `reminder_days_before`).
- `operational_assets`, `asset_maintenances`, `asset_transfers`, `asset_usage_logs` (dengan `fixed_asset_id` opsional untuk integrasi Modul 8.5).

### 3.10 Workflow, Pengeluaran & Anggaran (Modul 14, 15, 16)
- `approval_rules` & `approval_rule_steps`: aturan bertingkat (`module`, `min_amount`, `max_amount`, `step_order`, `approver_role_id`, `approver_user_id`).
- `approval_delegations`: delegasi sementara (`from_user_id`, `to_user_id`, `start_date`, `end_date`).
- `approval_requests` & `approval_actions`: inbox persetujuan tertunda & riwayat keputusan.
- `expense_categories`, `expenses`, `petty_cash_funds`, `petty_cash_transactions`.
- `budgets` & `budget_lines`: anggaran per tahun/bulan/departemen/proyek/COA, `allocated_amount`, `alert_threshold_pct`.

### 3.11 Reporting, Notifikasi, Admin, Lisensi & API (Modul 17–21)
- `custom_reports` & `scheduled_reports`: definisi query/kolom laporan kustom & jadwal kirim email.
- `notifications` & `notification_preferences`: in-app, email, WhatsApp per event.
- `audit_logs` *(immutable)*: `id`, `company_id`, `branch_id`, `user_id`, `module`, `entity_type`, `entity_id`, `action`, `before_json`, `after_json`, `ip_address`, `created_at`.
- `system_settings`, `backup_jobs`, `app_logs`.
- `license_installations`, `license_activations`: `installation_id`, `edition`, `max_users`, `features_json`, `license_payload_json`, `signature_ed25519`, `expires_at`, `support_until`, `mode` (`ONLINE|OFFLINE`).
- `api_keys`, `webhooks`, `webhook_deliveries`, `integration_logs`, `import_jobs`.

---

## 4. Strategi Indexing & Performa di Neon

Index komposit wajib untuk query ERP bervolume tinggi:
- `journal_entries (company_id, branch_id, entry_date DESC, status)`
- `journal_lines (coa_id, journal_entry_id)` & `journal_lines (partner_id)`
- `stock_movements (company_id, warehouse_id, product_id, moved_at DESC)`
- `stock_balances (company_id, warehouse_id, product_id, variant_id, batch_no)`
- `sales_invoices (company_id, branch_id, status, due_date)`
- `purchase_invoices (company_id, branch_id, status, due_date)`
- `audit_logs (company_id, entity_type, entity_id, created_at DESC)`

---

## 5. Neon Branching & Backup Strategy

- **Branching**: `main` (Production), `staging` (UAT), `dev/<feature>` (Preview/Development) dengan migrasi otomatis via `drizzle-kit migrate`.
- **Backup**: Menggabungkan Neon Point-in-Time Recovery (PITR) + fitur Backup/Restore pada Modul 19 (`pg_dump` terenkripsi ke Cloudflare R2 sesuai jadwal).

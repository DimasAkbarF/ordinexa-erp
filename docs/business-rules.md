# Business Rules, State Machines, Default COA & Indonesian Compliance — NEXORA ERP

Dokumen ini mengunci aturan bisnis operasional, transisi status dokumen (*state machine*), daftar akun default standar UKM Indonesia (SAK EMKM), serta rumus kepatuhan pajak & BPJS agar implementasi engine tidak ambigu.

---

## 1. Document Lifecycle State Machines

### 1.1 Sales Invoice & Purchase Invoice
```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> PENDING_APPROVAL: Submit (kena rule approval)
    DRAFT --> UNPAID: Post langsung (tanpa approval)
    PENDING_APPROVAL --> UNPAID: Approved & Posted (Auto-Journal)
    PENDING_APPROVAL --> REJECTED: Rejected
    REJECTED --> DRAFT: Revisi
    UNPAID --> PARTIAL_PAID: Pembayaran sebagian
    UNPAID --> PAID: Pembayaran penuh
    UNPAID --> OVERDUE: Lewat due_date (Cron harian)
    PARTIAL_PAID --> PAID: Pelunasan sisa
    PARTIAL_PAID --> OVERDUE: Lewat due_date
    OVERDUE --> PARTIAL_PAID: Pembayaran sebagian
    OVERDUE --> PAID: Pelunasan penuh
    UNPAID --> VOID: Pembatalan (Jurnal Pembalik otomatis)
```

### 1.2 Ringkasan Transisi Dokumen Operasional Lainnya

| Dokumen | Status Valid | Efek Sistem Penting |
| :--- | :--- | :--- |
| **Quotation** | `DRAFT` → `SENT` → `ACCEPTED` / `REJECTED` / `EXPIRED` → `CONVERTED` | Tidak memengaruhi stok maupun jurnal akuntansi. |
| **Sales Order (SO)** | `DRAFT` → `PENDING_APPROVAL` → `APPROVED` → `PARTIAL_DELIVERED` → `DELIVERED` / `CANCELLED` | Saat `APPROVED`, memindahkan stok dari `qty_available` ke `qty_reserved`. |
| **Delivery Order (DO)** | `DRAFT` → `SHIPPED` → `DELIVERED` / `VOID` | Saat `SHIPPED`, mengurangi `qty_reserved`, mencatat `stock_movements (OUT)`, dan posting jurnal HPP vs Persediaan. |
| **Purchase Requisition (PR)** | `DRAFT` → `PENDING_APPROVAL` → `APPROVED` / `REJECTED` → `CONVERTED` | Menjadi dasar pembuatan RFQ atau PO. |
| **Purchase Order (PO)** | `DRAFT` → `PENDING_APPROVAL` → `APPROVED` → `PARTIAL_RECEIVED` → `RECEIVED` / `CANCELLED` | Saat `SUBMIT`/`APPROVE`, mengecek sisa anggaran pembelian (Modul 16). |
| **Goods Receipt (GR)** | `DRAFT` → `POSTED` / `VOID` | Saat `POSTED`, menambah `qty_available`, menghitung ulang **Moving Weighted Average**, dan mencatat `stock_movements (IN)`. |
| **Stock Transfer** | `DRAFT` → `IN_TRANSIT` → `RECEIVED` / `CANCELLED` | Saat `IN_TRANSIT` stok keluar gudang asal; saat `RECEIVED` stok masuk gudang tujuan (cost tetap menggunakan avg cost gudang asal). |

---

## 2. Default Chart of Accounts (COA) Indonesia — SAK EMKM Seeder

Seeder otomatis saat perusahaan baru dibuat (dapat disesuaikan oleh Manajer Keuangan, akun bertanda `system` digunakan sebagai fallback oleh **Auto-Journal Engine**):

| Kode | Nama Akun | Tipe | Saldo Normal | Peran Auto-Journal |
| :---: | :--- | :--- | :---: | :--- |
| `1-1000` | Kas Kecil & Kas Tunai | `ASSET` | `DEBIT` | Default Petty Cash / Kas |
| `1-1100` | Bank (Induk Rekening Bank) | `ASSET` | `DEBIT` | Induk akun `company_bank_accounts` |
| `1-1200` | Piutang Usaha (AR) | `ASSET` | `DEBIT` | Auto-Journal Sales Invoice & Payment |
| `1-1300` | Persediaan Barang Dagang | `ASSET` | `DEBIT` | Auto-Journal GR, DO, Stock Opname |
| `1-1400` | PPN Masukan | `ASSET` | `DEBIT` | Auto-Journal Purchase Invoice (PPN) |
| `1-1500` | Uang Muka Pembelian / Biaya Dibayar Dimuka | `ASSET` | `DEBIT` | Prepaid & DP Vendor |
| `1-2100` | Aset Tetap (Peralatan, Kendaraan, Bangunan) | `ASSET` | `DEBIT` | Modul 8.5 Aset Tetap |
| `1-2200` | Akumulasi Penyusutan Aset Tetap | `ASSET` | `CREDIT` | Kontra-aset penyusutan bulanan |
| `2-1100` | Utang Usaha (AP) | `LIABILITY` | `CREDIT` | Auto-Journal Purchase Invoice |
| `2-1200` | PPN Keluaran | `LIABILITY` | `CREDIT` | Auto-Journal Sales Invoice (PPN) |
| `2-1300` | Utang Pajak (PPh 21, PPh 23, PPh Final) | `LIABILITY` | `CREDIT` | Auto-Journal Payroll & Purchase Tax |
| `2-1400` | Utang BPJS (Kesehatan & Ketenagakerjaan) | `LIABILITY` | `CREDIT` | Auto-Journal Payroll |
| `2-1500` | Utang Gaji & Tunjangan | `LIABILITY` | `CREDIT` | Auto-Journal Payroll |
| `3-1000` | Modal Disetor | `EQUITY` | `CREDIT` | Saldo Awal Ekuitas |
| `3-2000` | Laba Ditahan (*Retained Earnings*) | `EQUITY` | `CREDIT` | Jurnal Tutup Buku Tahunan |
| `3-3000` | Ikhtisar Laba Rugi (*Income Summary*) | `EQUITY` | `CREDIT` | Akun perantara Tutup Buku |
| `4-1000` | Pendapatan Penjualan | `REVENUE` | `CREDIT` | Auto-Journal Sales Invoice |
| `4-1100` | Diskon & Retur Penjualan | `REVENUE` | `DEBIT` | Kontra-pendapatan |
| `5-1000` | Harga Pokok Penjualan (HPP / COGS) | `COGS` | `DEBIT` | Auto-Journal Delivery Order / Sales |
| `5-2000` | Selisih Persediaan (Stock Opname / Rusak) | `COGS` | `DEBIT` | Auto-Journal Stock Adjustment/Opname |
| `6-1000` | Beban Gaji, Lembur & Tunjangan | `EXPENSE` | `DEBIT` | Auto-Journal Payroll |
| `6-1100` | Beban BPJS Perusahaan | `EXPENSE` | `DEBIT` | Auto-Journal Payroll |
| `6-2000` | Beban Operasional & Utilitas | `EXPENSE` | `DEBIT` | Modul 15 Pengeluaran |
| `6-3000` | Beban Penyusutan Aset Tetap | `EXPENSE` | `DEBIT` | Auto-Journal Penyusutan |
| `7-1000` | Pendapatan Lain-lain / Laba Pelepasan Aset | `REVENUE` | `CREDIT` | Disposal Aset / Bunga Bank |
| `8-1000` | Beban Lain-lain / Rugi Pelepasan Aset / Admin Bank | `EXPENSE` | `DEBIT` | Biaya Bank / Disposal Aset |

---

## 3. Referensi Kalkulasi Regulasi Indonesia (Configurable di DB)

> Semua tarif & batas upah **wajib disimpan di tabel konfigurasi (`tax_rates` / `payroll_settings`)** dan tidak boleh di-hardcode di kode aplikasi agar mudah diperbarui saat regulasi berubah.

### 3.1 Pajak Pertambahan Nilai (PPN) & PPh Transaksi (Modul 9)
- **PPN**: Default `11%` (mendukung tarif `12%` dan mekanisme DPP Nilai Lain `11/12` secara configurable).
- **Pembulatan Faktur Pajak**: Pembulatan ke bawah ke Rupiah penuh (*floor*) pada output e-Faktur sesuai aturan DJP, sementara ledger internal tetap menjaga `NUMERIC(18,2)`.
- **PPh 23**: Default `2%` untuk jasa tertentu (memotong utang ke vendor, masuk `Utang PPh 23`).
- **PPh Final UKM (PP 55)**: `0.5%` dari omzet bruto (opsional per profil pajak perusahaan).

### 3.2 BPJS Kesehatan & Ketenagakerjaan (Modul 10 Payroll)

| Program BPJS | Porsi Perusahaan | Porsi Karyawan | Batas Upah Maksimal (Configurable) |
| :--- | :---: | :---: | :--- |
| **BPJS Kesehatan** | `4.00%` | `1.00%` | Rp 12.000.000 / bulan |
| **JHT (Jaminan Hari Tua)** | `3.70%` | `2.00%` | Tidak ada batas atas |
| **JKK (Jaminan Kecelakaan Kerja)** | `0.24% – 1.74%` | `0%` | Sesuai tingkat risiko perusahaan |
| **JKM (Jaminan Kematian)** | `0.30%` | `0%` | Tidak ada batas atas |
| **JP (Jaminan Pensiun)** | `2.00%` | `1.00%` | Sesuai batas tahunan BPJS TK (configurable) |

### 3.3 PPh 21 (TER Bulanan & Rekonsiliasi Desember — PP 58/2023)
- **PTKP Dasar**:
  - `TK/0`: Rp 54.000.000 / tahun
  - Tambahan Kawin (`K`): +Rp 4.500.000
  - Tambahan Tanggungan (maks 3): +Rp 4.500.000 per tanggungan
- **Kategori TER Bulanan (Jan–Nov)**:
  - **TER A**: `TK/0`, `TK/1`, `K/0`
  - **TER B**: `TK/2`, `TK/3`, `K/1`, `K/2`
  - **TER C**: `K/3`
  - `PPh 21 Bulanan = Penghasilan Bruto Bulanan × Tarif TER (lookup tabel bracket)`.
- **Masa Pajak Desember**: Dihitung ulang memakai tarif progresif Pasal 17 (5%, 15%, 25%, 30%, 35%) dikurangi total PPh 21 yang sudah dipotong Jan–Nov.

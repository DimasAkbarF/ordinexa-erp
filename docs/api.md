# API Design, Server Actions & Integrations — NEXORA ERP

NEXORA ERP memisahkan jalur komunikasi secara tegas antara **UI Internal** (Server Components + Server Actions) dan **Integrasi Eksternal** (Public REST API + Webhooks + Import/Export).

---

## 1. Pola Internal UI: RSC + Protected Server Actions

### Pembacaan Data (Read)
- Halaman dashboard, daftar tabel, dan detail dokumen mengambil data langsung di **React Server Components (RSC)** melalui query layer `src/modules/<domain>/queries.ts`.
- Filter tabel, pencarian, sorting, dan pagination dikelola lewat URL query params (`nuqs`) agar dapat dibagikan dan di-refresh tanpa kehilangan konteks.

### Mutasi Data (Write) — Wrapper Wajib `createProtectedAction`
Setiap Server Action wajib dibungkus helper standar agar tidak pernah ada validasi, cek RBAC, cek cabang, atau audit log yang terlewat:

```ts
// Pola kontrak Server Action (konseptual)
export const createSalesInvoice = createProtectedAction({
  permission: { module: "sales", menu: "invoices", action: "create" },
  requireBranch: true,
  schema: createSalesInvoiceSchema, // Zod schema
  audit: { entityType: "sales_invoice", action: "CREATE" },
  handler: async ({ input, ctx }) => {
    // 1. Cek periode akuntansi OPEN
    // 2. Hitung subtotal/diskon/PPN pakai decimal.js
    // 3. Jalankan transaksi ACID: insert invoice + auto-numbering + auto-journal / approval
    return { id: invoice.id, invoiceNo: invoice.invoiceNo };
  },
});
```

### Kontrak Response Server Action
```ts
type ActionResult<T> =
  | { ok: true; data: T }
  | {
      ok: false;
      error: {
        code: "VALIDATION_ERROR" | "UNAUTHORIZED" | "FORBIDDEN" | "PERIOD_LOCKED" | "INSUFFICIENT_STOCK" | "CONFLICT" | "INTERNAL_ERROR";
        message: string;
        fieldErrors?: Record<string, string[]>;
      };
    };
```

---

## 2. Public REST API (`/api/v1/*`) — Modul 21

Digunakan untuk integrasi pihak ketiga, aplikasi mobile/POS eksternal, atau otomasi internal pelanggan.

### Autentikasi & Keamanan
- Header wajib: `Authorization: Bearer nxr_live_<token>`
- Token disimpan dalam bentuk **SHA-256 hash** di tabel `api_keys` (plaintext hanya ditampilkan 1 kali saat dibuat).
- Setiap API key memiliki **scopes** eksplisit (misal `sales:read`, `sales:write`, `inventory:read`) dan `branch_ids` yang diizinkan.
- **Rate Limiting**: Default 120 req/menit per API key (mengembalikan `429 Too Many Requests` + header `Retry-After`).
- **Idempotency**: Request `POST` transaksi finansial mendukung header `Idempotency-Key` untuk mencegah duplikasi faktur/pembayaran saat retry jaringan.

### Endpoint Utama v1

| Domain | Endpoints |
| :--- | :--- |
| **CRM / Partners** | `GET/POST /api/v1/partners`, `GET/PATCH /api/v1/partners/:id` |
| **Inventory** | `GET/POST /api/v1/products`, `GET /api/v1/stock/balances`, `POST /api/v1/stock/adjustments` |
| **Sales** | `GET/POST /api/v1/sales/orders`, `GET/POST /api/v1/sales/invoices`, `POST /api/v1/sales/payments` |
| **Purchasing** | `GET/POST /api/v1/purchasing/orders`, `POST /api/v1/purchasing/receipts` |
| **Accounting** | `GET /api/v1/accounting/coa`, `GET/POST /api/v1/accounting/journals`, `GET /api/v1/accounting/reports/:type` |
| **HRM** | `GET /api/v1/hrm/employees`, `POST /api/v1/hrm/attendances/check-in` |
| **System / Health** | `GET /api/v1/health`, `GET /api/docs` (Scalar OpenAPI 3.1 UI) |

### Envelope Pagination & Error Standar
```json
// Success (List)
{
  "data": [],
  "meta": { "page": 1, "limit": 25, "total": 142, "totalPages": 6 }
}

// Error (RFC 7807 style)
{
  "error": {
    "code": "PERIOD_LOCKED",
    "message": "Periode akuntansi Oktober 2026 sudah dikunci.",
    "requestId": "req_01J..."
  }
}
```

---

## 3. Outbound Webhook Engine (Modul 21)

- **Event Catalog**: `sales.invoice.created`, `sales.invoice.paid`, `sales.order.approved`, `purchase.po.approved`, `inventory.stock.low`, `approval.requested`, `approval.decided`, `hrm.payroll.posted`.
- **Verifikasi Tanda Tangan**: Setiap payload ditandatangani dengan `HMAC-SHA256` pada header `X-Nexora-Signature: t=<unix>,v1=<hex_hmac>` agar penerima dapat memverifikasi keaslian payload.
- **Retry Policy**: Exponential backoff maksimal 5 kali (1m, 5m, 30m, 2h, 12h); seluruh percobaan, HTTP status, dan response body dicatat di `webhook_deliveries`.

---

## 4. Pipeline Impor/Ekspor & Konektor Eksternal

### 4.1 Impor Massal CSV & XLSX (Modul 21)
Alur 3 tahap untuk mencegah data kotor masuk ke Neon:
1. **Upload & Parse**: Parsing `papaparse` / `exceljs`, simpan file sementara di R2.
2. **Dry-Run Validation**: Validasi setiap baris dengan Zod (cek duplikasi SKU/kode akun, referensi kategori/cabang valid) dan tampilkan tabel preview berisi jumlah baris valid vs daftar error per nomor baris.
3. **Atomic Commit**: Hanya commit jika user mengonfirmasi (mendukung mode "All-or-Nothing" atau "Import Valid Rows Only") dan catat ke `import_jobs`.

### 4.2 Impor Mutasi Rekening Bank (Modul 8.3 & 21)
- Parser adapter untuk format ekspor mutasi bank Indonesia (**BCA CSV, Mandiri CSV/XLSX, BRI CSV, standar MT940**).
- Deduplikasi otomatis berdasarkan `(bank_account_id, tx_date, amount, reference_hash)` agar impor ulang tidak menggandakan mutasi.

### 4.3 Ekspor Dokumen & Laporan (`/api/export/*`)
- **PDF**: Faktur Penjualan, Surat Jalan, PO, Slip Gaji, Laba Rugi, Neraca, Arus Kas via `@react-pdf/renderer`.
- **XLSX**: Semua tabel ERP & laporan keuangan (dengan format kolom angka/rupiah asli Excel, bukan teks) via `exceljs`.
- **CSV**: Ekspor data mentah & format Pajak (e-Faktur / Coretax).

### 4.4 Konektor Eksternal (Adapter Pattern)
- **Email**: `EmailAdapter` (SMTP kustom perusahaan dari Modul 19 atau Resend).
- **WhatsApp**: `WhatsAppAdapter` (Meta WhatsApp Cloud API atau gateway lokal Fonnte/Wablas) untuk notifikasi approval, jatuh tempo faktur, dan stok minimum.
- **Payment Gateway**: `PaymentGatewayAdapter` (Midtrans / Xendit) — menghasilkan link pembayaran pada Sales Invoice dan memproses inbound webhook `/api/webhooks/payment/:provider` (dengan verifikasi signature provider) untuk otomatis mencatat pembayaran & jurnal kas.

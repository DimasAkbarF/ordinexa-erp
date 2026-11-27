# Tech Stack & Starter Template Specification — NEXORA ERP

Dokumen ini menetapkan seluruh teknologi, versi target, starter template, dan library pendukung yang disetujui untuk membangun NEXORA ERP di atas **Next.js + shadcn/ui + Neon PostgreSQL**.

---

## 1. Core Stack Summary

| Layer | Teknologi Terpilih | Alasan Teknis |
| :--- | :--- | :--- |
| **Framework** | **Next.js 15 / 16 (App Router)** + **React 19** | RSC untuk read-heavy ERP dashboard/laporan, Server Actions untuk mutasi tervalidasi, Route Handlers untuk Public REST API `/api/v1/*`. |
| **Bahasa** | **TypeScript 5.x (`strict: true`)** | Keamanan tipe end-to-end dari skema Drizzle DB → Zod → Server Actions → UI. |
| **Styling & UI** | **Tailwind CSS v4** + **shadcn/ui (`new-york`)** | Zero-runtime CSS variables (OKLCH), komponen aksesibel penuh berbasis Radix UI, mudah dikustomisasi tanpa lock-in. |
| **Ikon** | **`@tabler/icons-react`** (`"iconLibrary": "tabler"`) | **Pengganti resmi `lucide-react`** yang didukung native oleh `shadcn` CLI; 5.000+ ikon enterprise/finance. |
| **Starter Template** | **`arhamkhnz/next-shadcn-admin-dashboard` (Studio Admin)** + Official shadcn Blocks | Menghindari membangun shell dashboard, sidebar, RBAC layout, dan data table dari nol. |
| **Database** | **Neon PostgreSQL** (`@neondatabase/serverless`) | Serverless Postgres dengan database branching (dev/preview/prod), autoscaling, PITR backup, dan dukungan penuh `NUMERIC`, CTE, serta transactional locking. |
| **ORM & Migrasi** | **Drizzle ORM** + `drizzle-kit` | Ringan untuk serverless/edge, SQL-first untuk query akuntansi/agregasi kompleks (General Ledger, Aging, Trial Balance), zero cold-start overhead. |
| **Authentication** | **Better Auth** (Drizzle Adapter) | Self-hosted/full-control di Neon DB; native support untuk Email/Password, TOTP 2FA, Session Management, Account Lockout, dan RBAC — cocok untuk ERP berlisensi tanpa biaya per-MAU pihak ketiga. |
| **Package Manager** | **pnpm** | Cepat, disk-efficient, strict dependency resolution. |

---

## 2. Starter Template Strategy (Tidak Membangun dari Nol)

### Template Utama: `arhamkhnz/next-shadcn-admin-dashboard` (Studio Admin)
Keunggulan untuk NEXORA ERP:
- Sudah menggunakan **Next.js App Router + TypeScript + Tailwind CSS v4 + shadcn/ui**.
- Sudah menyediakan layout multi-dashboard (**CRM, Finance, Analytics**) yang langsung cocok sebagai fondasi Modul 1 (Dashboard), Modul 4 (CRM), dan Modul 8 (Keuangan).
- Sudah terintegrasi dengan **TanStack Table**, **Recharts**, theme switcher (Light/Dark), dan struktur navigasi berbasis konfigurasi (mudah dihubungkan ke RBAC Modul 3).

### Prosedur Adaptasi Template pada Phase 0
1. Clone/init starter template ke root `/home/dimskuyy/ordinexa-erp`.
2. **Hapus `lucide-react` secara total**:
   - `pnpm remove lucide-react`
   - `pnpm add @tabler/icons-react`
   - Set `"iconLibrary": "tabler"` di `components.json`.
   - Ganti seluruh import ikon bawaan template ke `@tabler/icons-react`.
   - Pasang aturan ESLint `no-restricted-imports` untuk `lucide-react`.
3. **Terapkan Tema Emerald NEXORA**:
   - Ganti token warna di `src/app/globals.css` dengan token OKLCH Emerald/Forest Green dari [docs/style.md](./style.md).
4. **Tambahkan Official shadcn/ui Blocks** bila diperlukan:
   - `npx shadcn@latest add login-03` (halaman login/2FA split-panel dengan Forest Gradient).
   - `npx shadcn@latest add sidebar-07` (jika perlu penyempurnaan collapsible sidebar).
5. Bersihkan mock data bawaan template dan hubungkan ke layer Drizzle ORM + Neon.

---

## 3. Library Ekosistem yang Disetujui

### Data, Form & State
- **Tabel Data ERP**: `@tanstack/react-table` v8 (server-side pagination, sorting, multi-column filtering, row selection, pinned columns).
- **URL State untuk Filter & Pagination**: `nuqs` (agar filter laporan/tabel tersimpan di URL dan bisa di-bookmark/share).
- **Form & Validasi**: `react-hook-form`, `@hookform/resolvers`, `zod`.
- **Kalkulasi Finansial Presisi**: `decimal.js` (wajib untuk semua perhitungan uang, pajak, penyusutan, dan Moving Weighted Average).
- **Tanggal & Zona Waktu**: `date-fns` + `@date-fns/tz` (dukungan penuh WIB/WITA/WIT & format `id`).

### Visualisasi, Dokumen & Ekspor/Impor
- **Grafik**: `recharts` (hanya melalui wrapper `shadcn/ui` `Chart`).
- **Cetak PDF (Invoice, PO, Slip Gaji, Laporan Keuangan)**: `@react-pdf/renderer` (render PDF deterministik di server/route handler tanpa butuh headless browser berat).
- **Ekspor & Impor Excel (XLSX)**: `exceljs`.
- **Ekspor & Impor CSV**: `papaparse`.
- **Barcode & QR Code**: `bwip-js` atau `qrcode` (untuk SKU barcode di Modul 7 dan QR absensi di Modul 10).

### Infrastruktur, Storage & Integrasi
- **File Storage (Dokumen, Bukti Struk, Logo, Dokumen Karyawan)**: S3-compatible (**Cloudflare R2** atau **Vercel Blob**) dengan signed URL untuk unduhan terproteksi.
- **Email**: `nodemailer` (mendukung custom SMTP per perusahaan sesuai Modul 19) + adapter **Resend** opsional.
- **WhatsApp Notification**: Adapter modular mendukung **WhatsApp Cloud API (Meta)** dan gateway lokal Indonesia (misal Fonnte/Wablas).
- **Payment Gateway**: Adapter modular untuk **Midtrans** dan **Xendit** (Virtual Account, QRIS, webhook settlement).
- **Background Jobs & Cron**: Vercel Cron / QStash / Trigger.dev (untuk recurring invoice, recurring journal, pengingat jatuh tempo, stok minimum, scheduled reports, dan auto-backup).
- **API Docs**: OpenAPI 3.1 + **Scalar** (`/api/docs`) untuk Modul 21.
- **Kriptografi Lisensi**: Node.js built-in `node:crypto` (**Ed25519** asymmetric sign/verify) untuk Modul 20.

### Testing & Quality Gates
- **Unit & Integration Test**: `vitest` (wajib untuk menguji Accounting Engine, Moving Weighted Average, PPN/PPh 21/BPJS, Approval Engine, dan License Verifier).
- **E2E Test**: `playwright` (alur kritis: Login + 2FA, Quote → Invoice → Payment → Auto-Journal, PR → PO → GR → Stock Card).
- **Linting & Formatting**: ESLint 9 (flat config + ban `lucide-react`) + Prettier.

---

## 4. Daftar Dependensi yang Dilarang

| Paket | Alasan Dilarang | Pengganti |
| :--- | :--- | :--- |
| `lucide-react` | Larangan mutlak proyek | `@tabler/icons-react` |
| `@mui/*`, `antd`, `@chakra-ui/*`, `@mantine/*` | Konflik dengan sistem desain full shadcn/ui | `shadcn/ui` |
| `moment` | Deprecated, bundle besar | `date-fns` |
| `puppeteer` (untuk generate invoice PDF rutin) | Terlalu berat untuk serverless Next.js | `@react-pdf/renderer` |
| `axios` | Tidak perlu; `fetch` native Next.js sudah cukup | `fetch` native |

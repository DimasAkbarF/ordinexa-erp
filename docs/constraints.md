# Hard Engineering Constraints & Larangan Mutlak (NEXORA ERP)

Dokumen ini adalah **kontrak teknis wajib** bagi developer dan AI coding agent yang mengerjakan repositori `ordinexa-erp`. Pelanggaran terhadap aturan di bawah ini dianggap **build-breaking** dan tidak boleh di-merge.

---

## 1. Larangan Mutlak: ZERO `lucide-react`

`lucide-react` **DILARANG KERAS** diinstal, diimpor, atau digunakan di file mana pun (termasuk di dalam `src/components/ui/*`).

### Pengganti Wajib
Gunakan **`@tabler/icons-react`** yang didukung secara native oleh CLI `shadcn/ui` melalui properti `iconLibrary` di `components.json`.

```json
// components.json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/app/globals.css",
    "baseColor": "zinc",
    "cssVariables": true
  },
  "iconLibrary": "tabler",
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib/lib",
    "hooks": "@/hooks"
  }
}
```

### Penegakan Otomatis via ESLint
Wajib pasang aturan berikut di `eslint.config.mjs` sejak Phase 0:

```js
// eslint.config.mjs
{
  rules: {
    "no-restricted-imports": [
      "error",
      {
        paths: [
          {
            name: "lucide-react",
            message: "DILARANG menggunakan lucide-react. Gunakan @tabler/icons-react sesuai docs/constraints.md."
          }
        ],
        patterns: [
          {
            group: ["lucide-react/*"],
            message: "DILARANG menggunakan lucide-react. Gunakan @tabler/icons-react."
          }
        ]
      }
    ]
  }
}
```

> **Catatan migrasi starter template**: Jika starter template (`next-shadcn-admin-dashboard`) membawa `lucide-react`, langkah pertama pada Phase 0 adalah menjalankan `pnpm remove lucide-react`, mengganti seluruh import ke `@tabler/icons-react`, dan memastikan `grep -r "lucide-react" src/ package.json` mengembalikan **0 hasil**.

---

## 2. Wajib Full shadcn/ui & Template-First (Dilarang Membuat UI dari Nol)

1. **Dilarang menulis primitif UI manual**: Jangan pernah membuat komponen custom untuk button, modal/dialog, dropdown, select, combobox, checkbox, switch, tabs, tooltip, popover, toast/sonner, calendar, date-picker, sheet/drawer, sidebar, atau card dari raw HTML/CSS. Selalu install dan gunakan komponen resmi dari `npx shadcn@latest add <component>`.
2. **Gunakan Official shadcn/ui Blocks & Starter Template**:
   - Shell layout, sidebar navigasi multi-level, topbar, dan halaman auth wajib menggunakan fondasi **Studio Admin (`next-shadcn-admin-dashboard`)** + official shadcn blocks (`sidebar-07` / `sidebar-08`, `dashboard-01`, `login-03`).
   - Seluruh tabel data ERP wajib memakai satu komponen reusable `<DataTable />` berbasis **TanStack Table v8 + shadcn `Table`**, bukan membuat `<table>` manual per modul.
   - Seluruh grafik wajib memakai **shadcn `Chart` (Recharts)** dengan token warna tema, bukan library chart acak lain.
   - Seluruh form wajib memakai **shadcn `Form` + `react-hook-form` + `zod`**.
3. **No bloat dependencies**: Jangan install UI kit kompetitor (MUI, Ant Design, Chakra UI, Mantine, DaisyUI, Bootstrap).

---

## 3. Larangan Anti-AI-Slop Design

Tampilan NEXORA ERP harus terasa seperti software finansial/enterprise profesional (tenang, padat informasi, presisi tinggi), **bukan** template generik buatan AI.

| Dilarang Keras (AI Slop) | Wajib Dilakukan (Standar NEXORA) |
| :--- | :--- |
| Gradien neon, ungu-indigo-pink, atau background kartu penuh warna mencolok | Permukaan netral bersih (`zinc`/`slate`) dengan aksen **Emerald/Forest Green** dan gradien hijau halus (*subtle*) hanya pada elemen terkontrol (brand mark, tombol CTA utama, highlight aktif) |
| Emoji Unicode (`✨`, `🚀`, `💰`, `🔥`, `📊`) di dalam label UI, tombol, sidebar, atau badge | Gunakan ikon vektor `@tabler/icons-react` berukuran konsisten (`size-4` / `16px` di tombol & nav, `size-5` di header) |
| Copywriting fluff/marketing di dalam aplikasi ("Kelola bisnis Anda dengan keajaiban AI!", "✨ Smart Insights") | Copywriting fungsional, langsung, dan akurat dalam Bahasa Indonesia ("Buat Faktur Penjualan", "Rekonsiliasi Bank", "Stok Minimum Tercapai") |
| Angka mata uang yang melompat-lompat lebarnya | Wajib `font-mono tabular-nums` dan rata kanan (`text-right`) untuk seluruh kolom nominal, kuantitas, persentase, dan saldo |
| Multiple primary CTA buttons di satu layar yang sama | Maksimal **1 Primary Button** (Emerald) per header halaman/modal; aksi sekunder memakai `variant="outline"` atau `variant="ghost"` |
| Padding & spacing acak | Ikuti grid ketat kelipatan 4px (`gap-2`, `gap-4`, `p-4`, `p-6`) |

Detail token warna dan komponen lengkap lihat di [docs/style.md](./style.md).

---

## 4. Pagar Integritas Data & Akuntansi (Financial Safety)

1. **Dilarang menggunakan JavaScript `Number` (IEEE 754 float) untuk operasi aritmatika uang**:
   - Semua kolom uang di Neon PostgreSQL wajib `NUMERIC(18, 2)` (kuantitas/harga satuan `NUMERIC(18, 4)`).
   - Semua kalkulasi di TypeScript (subtotal, diskon, PPN, PPh, penyusutan, moving weighted average, payroll) wajib memakai **`decimal.js`** atau integer minor-unit yang dikonversi eksplisit.
2. **Invarian Double-Entry Mutlak**:
   - Setiap `journal_entry` yang berstatus `POSTED` wajib memenuhi `SUM(debit) === SUM(credit)` dan minimal memiliki 2 baris (`journal_lines`).
   - Dilarang mengubah (`UPDATE`) atau menghapus (`DELETE`) jurnal yang sudah `POSTED`. Koreksi wajib melalui **Jurnal Pembalik (Reversing Entry)** atau **Jurnal Penyesuaian**.
3. **Kunci Periode Akuntansi (Period Lock)**:
   - Setiap transaksi finansial (penjualan, pembelian, kas/bank, jurnal manual, penyesuaian stok) wajib memvalidasi tanggal transaksi terhadap status `accounting_periods`. Jika periode `LOCKED` atau `CLOSED`, operasi wajib ditolak di level service dan API.
4. **Dilarang Hard-Delete Data Transaksi & Master Berelasi**:
   - Transaksi yang sudah diposting tidak boleh dihapus permanen. Gunakan status `VOID` / `CANCELLED` + audit log. Master data (produk, pelanggan, akun COA, karyawan) menggunakan `deleted_at` (soft-delete) atau status `INACTIVE`.
5. **Isolasi Multi-Cabang & Multi-Perusahaan**:
   - Setiap query database untuk entitas operasional **wajib** menyertakan filter `company_id` (dan `branch_id` sesuai izin cabang user) yang diambil dari session server — **dilarang** mempercayai `company_id` atau `branch_id` mentah dari request body client tanpa validasi hak akses.

---

## 5. Pagar Keamanan, Eksekusi Bertahap & Kualitas Kode

1. **Wajib Eksekusi Bertahap (Dilarang Bangun Semua Fitur Sekaligus)**:
   - Kerjakan **hanya 1 fase atau 1 sub-modul/slice kecil** dalam satu iterasi sesuai [docs/task.md](./task.md).
   - **Dilarang** membuat boilerplate kosong untuk 10+ modul sekaligus atau loncat ke fase berikutnya sebelum **Verification Gate** fase saat ini lulus dan disetujui user.
2. **Dilarang membungkam error**: Dilarang memakai `any`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, atau `catch {}` kosong untuk memaksa build hijau.
3. **Zero Client-Side Auth Trust**: Pemeriksaan RBAC (`hasPermission(user, module, action)`) wajib dijalankan di dalam setiap **Server Action**, **Route Handler**, dan **Server Component** — menyembunyikan tombol di UI hanya bersifat kosmetik.
4. **Validasi Input di Batas Server**: Semua input Server Action dan REST API wajib divalidasi dengan skema **Zod** sebelum menyentuh database.
5. **Proteksi Rahasia**: Dilarang commit `.env`, kunci privat Ed25519 lisensi, atau kredensial Neon/SMTP/WhatsApp ke git.
6. **Verifikasi Wajib Sebelum Selesai**: Setiap perubahan kode wajib lolos `pnpm tsc --noEmit && pnpm lint && pnpm build` serta pengujian unit pada engine finansial/pajak/stok.

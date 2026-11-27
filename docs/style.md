# Design System, UI/UX & Anti-AI-Slop Guide — NEXORA ERP

Dokumen ini mendefinisikan identitas visual, token warna, tipografi, aturan penggunaan komponen **shadcn/ui**, dan pagar **Anti-AI-Slop** untuk NEXORA ERP.

---

## 1. Filosofi Desain: "Calm Financial Craft"

ERP digunakan 6–8 jam sehari oleh akuntan, staf gudang, dan manajer. Desain harus memprioritaskan **keterbacaan data, kejelasan hierarki, dan kelelahan mata minimal** — bukan dekorasi berlebihan.

- **Basis Netral Bersih**: Permukaan utama menggunakan abu-abu netral dingin (`zinc` / `slate`) agar angka, tabel, dan status badge mudah dipindai.
- **Identitas Emerald / Forest Green**: Hijau zamrud tua yang melambangkan stabilitas finansial dan pertumbuhan, dipadukan dengan **gradien hijau sangat halus (*subtle gradient*)** hanya pada titik fokus tertentu.
- **Full shadcn/ui**: Seluruh antarmuka memakai komponen resmi shadcn/ui (`style: new-york`) tanpa primitif custom.
- **Zero `lucide-react` & Zero Emoji**: Seluruh ikon memakai **`@tabler/icons-react`** (`stroke={1.75}` untuk kesan presisi).

---

## 2. Sistem Warna & Token CSS (Tailwind CSS v4 / OKLCH)

Token berikut diterapkan langsung di `src/app/globals.css` menggantikan default shadcn/ui.

### Light Mode (Default ERP Workspace)
```css
:root {
  --radius: 0.5rem;

  /* Surfaces */
  --background: oklch(0.985 0.002 240);       /* #F8FAFC - kanvas lembut */
  --foreground: oklch(0.145 0.012 240);       /* #0F172A - teks utama */
  --card: oklch(1 0 0);                       /* #FFFFFF - kartu & tabel */
  --card-foreground: oklch(0.145 0.012 240);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.145 0.012 240);

  /* Brand Primary: Emerald / Forest Green */
  --primary: oklch(0.495 0.125 162);          /* ~#057A55 / Emerald 700 */
  --primary-foreground: oklch(0.99 0.005 162);

  /* Secondary & Muted */
  --secondary: oklch(0.955 0.012 162);        /* Wash hijau sangat tipis */
  --secondary-foreground: oklch(0.28 0.07 162);
  --muted: oklch(0.96 0.004 240);
  --muted-foreground: oklch(0.48 0.014 240);
  --accent: oklch(0.945 0.018 162);           /* Hover/Active tint halus */
  --accent-foreground: oklch(0.25 0.075 162);

  /* Borders & Inputs */
  --border: oklch(0.905 0.006 240);
  --input: oklch(0.89 0.008 240);
  --ring: oklch(0.54 0.13 162);               /* Focus ring Emerald */

  /* Semantic Status */
  --destructive: oklch(0.55 0.21 25);         /* Merah tegas utk error/void */
  --destructive-foreground: oklch(0.99 0 0);
  --warning: oklch(0.72 0.16 70);             /* Amber utk jatuh tempo / stok min */
  --info: oklch(0.55 0.14 245);               /* Biru kalem utk info/draft */

  /* Sidebar */
  --sidebar: oklch(0.992 0.003 162);
  --sidebar-foreground: oklch(0.22 0.015 240);
  --sidebar-primary: oklch(0.495 0.125 162);
  --sidebar-primary-foreground: oklch(0.99 0.005 162);
  --sidebar-accent: oklch(0.94 0.022 162);
  --sidebar-accent-foreground: oklch(0.24 0.08 162);
  --sidebar-border: oklch(0.91 0.008 240);

  /* Charts (Monokrom Emerald + Netral + Aksen Fungsional) */
  --chart-1: oklch(0.50 0.13 162);            /* Emerald 700 - Pendapatan */
  --chart-2: oklch(0.66 0.14 162);            /* Emerald 500 - Laba Kotor */
  --chart-3: oklch(0.45 0.03 240);            /* Slate 600 - Pengeluaran */
  --chart-4: oklch(0.72 0.15 75);             /* Amber - Piutang/Pending */
  --chart-5: oklch(0.56 0.18 25);             /* Rose/Red - Overdue/Defisit */
}
```

### Dark Mode
```css
.dark {
  --background: oklch(0.135 0.008 240);       /* #090C10 */
  --foreground: oklch(0.96 0.005 240);
  --card: oklch(0.17 0.009 240);              /* #11151C */
  --card-foreground: oklch(0.96 0.005 240);
  --popover: oklch(0.17 0.009 240);
  --popover-foreground: oklch(0.96 0.005 240);

  --primary: oklch(0.64 0.145 162);           /* Emerald 500 - kontras tinggi di dark */
  --primary-foreground: oklch(0.12 0.03 162);

  --secondary: oklch(0.23 0.025 162);
  --secondary-foreground: oklch(0.88 0.06 162);
  --muted: oklch(0.22 0.009 240);
  --muted-foreground: oklch(0.68 0.012 240);
  --accent: oklch(0.24 0.032 162);
  --accent-foreground: oklch(0.90 0.06 162);

  --border: oklch(0.26 0.01 240);
  --input: oklch(0.28 0.012 240);
  --ring: oklch(0.64 0.145 162);

  --sidebar: oklch(0.15 0.009 240);
  --sidebar-foreground: oklch(0.92 0.008 240);
  --sidebar-primary: oklch(0.64 0.145 162);
  --sidebar-primary-foreground: oklch(0.12 0.03 162);
  --sidebar-accent: oklch(0.22 0.03 162);
  --sidebar-accent-foreground: oklch(0.92 0.06 162);
  --sidebar-border: oklch(0.24 0.01 240);
}
```

### Kebijakan Gradien Hijau Halus (*Subtle Green Gradient Policy*)
Gradien hijau diperbolehkan **hanya** melalui 3 utility class terstandar berikut agar tetap elegan dan tidak norak:

```css
/* 1. Brand Mark & Primary CTA Sheen (sangat tipis, arah 180deg) */
.bg-nexora-primary-gradient {
  background: linear-gradient(180deg, oklch(0.53 0.13 162) 0%, oklch(0.45 0.12 165) 100%);
}

/* 2. Executive KPI Header Wash (2-4% tint, tidak mengganggu teks) */
.bg-nexora-surface-wash {
  background: linear-gradient(135deg, oklch(0.985 0.012 162) 0%, oklch(0.995 0.002 240) 60%);
}
.dark .bg-nexora-surface-wash {
  background: linear-gradient(135deg, oklch(0.19 0.025 162) 0%, oklch(0.17 0.009 240) 60%);
}

/* 3. Auth / License Activation Side Panel (Forest Emerald mendalam) */
.bg-nexora-forest-panel {
  background: linear-gradient(160deg, oklch(0.26 0.075 165) 0%, oklch(0.17 0.055 168) 100%);
}
```

> **Larangan**: Jangan pernah menaruh gradien di belakang data table, di dalam input form, di seluruh card secara bersamaan, atau mencampur hijau dengan ungu/cyan/neon.

---

## 3. Tipografi & Ergonomi Angka Finansial

- **Font UI**: `Plus Jakarta Sans` atau `Inter` (via `next/font/google`, bobot 400, 500, 600, 700).
- **Font Angka & Kode**: `JetBrains Mono` atau `Geist Mono` dengan `tabular-nums`.
- **Aturan Wajib Format Data**:
  - **Mata Uang**: `Rp 12.450.000,00` (atau tanpa desimal di KPI ringkas `Rp 12,45 Jt`), selalu `font-mono tabular-nums text-right`.
  - **Angka Negatif Akuntansi**: Tampilkan `(Rp 1.250.000,00)` dengan warna `text-destructive` di laporan keuangan.
  - **Nomor Dokumen & SKU**: `INV/2026/11/00042`, `SKU-BRG-001` menggunakan `font-mono text-xs`.
  - **Tanggal**: Format Indonesia standar `28 Nov 2026` atau ISO pendek `2026-11-28` di tabel padat.

---

## 4. Standar Ikon (`@tabler/icons-react`)

- **Dilarang**: `lucide-react` dan emoji Unicode.
- **Ukuran & Stroke Standar**:
  - Sidebar & Tombol: `size={16}` (`className="size-4 shrink-0"`), `stroke={1.75}`
  - Header Halaman / KPI Card: `size={20}` (`className="size-5"`), `stroke={1.75}`
  - Empty State: `size={36}` (`className="size-9 text-muted-foreground"`), `stroke={1.5}`
- **Varian Aktif**: Boleh menggunakan varian *filled* Tabler (misal `IconLayoutDashboardFilled`) untuk item sidebar yang sedang aktif agar status navigasi jelas.

---

## 5. Pemetaan Pola UI ERP ke Komponen shadcn/ui

Semua antarmuka wajib memetakan pola berikut langsung ke komponen shadcn/ui:

| Pola ERP | Komponen shadcn/ui Wajib | Catatan Penggunaan |
| :--- | :--- | :--- |
| **App Shell & Navigasi** | `Sidebar` (`sidebar-07` / Studio Admin) + `Breadcrumb` + `Separator` | Sidebar collapsible dengan grup modul (Utama, Komersial, Keuangan, SDM & Proyek, Sistem) + Branch Switcher di header sidebar |
| **Global Search / Quick Jump** | `Command` (`Cmd+K` / `Ctrl+K`) | Lompat cepat ke faktur, pelanggan, SKU, atau menu modul |
| **Daftar Data (Invoice, PO, Stok, Karyawan)** | `Table` + `@tanstack/react-table` + `Pagination` + `DropdownMenu` | Toolbar terstandar: Search input, Faceted Filter (`Popover` + `Command`), Date Range (`Calendar`), Column Toggle, Export |
| **Quick Create / Quick Detail** | `Sheet` (kanan) | Untuk membuat master cepat (Pelanggan, Produk, Kategori) atau melihat detail transaksi tanpa pindah halaman |
| **Form Transaksi Panjang** | `Card` + `Form` (`react-hook-form` + `zod`) + `Tabs` | Header dokumen di atas, line-items editable table di tengah, ringkasan subtotal/diskon/PPN/total di kanan bawah |
| **Konfirmasi Berbahaya (Void, Lock Period, Delete)** | `AlertDialog` | Wajib konfirmasi eksplisit; untuk Lock Period & Tutup Buku wajib ketik kata konfirmasi |
| **Status Dokumen** | `Badge` | `Draft` (secondary), `Pending Approval` (amber outline), `Approved/Posted` (emerald subtle), `Overdue/Void` (destructive subtle) |
| **Grafik Dashboard & Laporan** | `Chart` (`ChartContainer`, `ChartTooltip`) berbasis Recharts | Selalu gunakan CSS vars `--chart-1..5` |
| **Notifikasi & Feedback** | `Sonner` (`toast`) + `Popover` (Notification Bell) | Toast ringkas 1 kalimat; gunakan `Skeleton` untuk loading state, bukan spinner layar penuh |

---

## 6. Checklist Audit Anti-AI-Slop (Sebelum Merge UI)

- [ ] Tidak ada `lucide-react` di file mana pun.
- [ ] Tidak ada emoji di label, tombol, sidebar, atau tabel.
- [ ] Maksimal 1 tombol primary (Emerald) per viewport/header.
- [ ] Tidak ada gradien mencolok; hanya menggunakan 3 class gradien halus NEXORA bila relevan.
- [ ] Semua kolom angka/nominal menggunakan `font-mono tabular-nums text-right`.
- [ ] Empty state menampilkan ikon Tabler netral + 1 kalimat jelas + 1 tombol aksi.
- [ ] Berfungsi rapi di Light Mode, Dark Mode, dan layar 1280px–1920px (serta tablet untuk approval/absensi).

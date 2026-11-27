# Product Requirements Document (PRD) — NEXORA ERP

- **Nama Produk**: NEXORA ERP (Repositori: `ordinexa-erp`)
- **Target Pasar**: Usaha Kecil & Menengah (UKM) Indonesia lintas industri (perdagangan, distribusi, jasa, kontraktor/proyek)
- **Sumber Spesifikasi**: `NEXORA_ERP_Feature_List.md` (21 Modul Inti + 1 Modul Pengembangan Berikutnya)
- **Target Stack**: Next.js (App Router), shadcn/ui, Neon PostgreSQL

---

## 1. Visi Produk & Tujuan Bisnis

NEXORA ERP menyediakan satu platform operasional dan keuangan terintegrasi bagi UKM Indonesia agar seluruh alur bisnis—dari prospek CRM, penjualan, pembelian, gudang, akuntansi double-entry, perpajakan Indonesia, SDM/payroll, proyek, hingga pelaporan eksekutif—berjalan real-time dalam satu sumber kebenaran (*single source of truth*).

### Masalah yang Diselesaikan
- Data terpecah antara spreadsheet stok, aplikasi kasir/faktur terpisah, dan pembukuan manual di akhir bulan.
- Rekonsiliasi pajak Indonesia (PPN, PPh 21, Faktur Pajak) dan BPJS yang rawan salah hitung.
- Kurangnya kontrol persetujuan (*approval*) dan audit trail pada transaksi pembelian, pengeluaran, dan perubahan stok.
- Kebutuhan kontrol cabang (*multi-branch*) serta model distribusi lisensi fleksibel (online/offline).

---

## 2. Persona Pengguna

| Persona | Peran Utama | Modul Fokus |
| :--- | :--- | :--- |
| **Pemilik Bisnis / Direktur** | Memantau kesehatan kas, laba/rugi, target, dan memberi persetujuan nominal besar | Dashboard, Reporting & Analytics, Workflow Approval, Anggaran |
| **Manajer Keuangan / Akuntan** | Mengelola COA, jurnal, rekonsiliasi bank, AR/AP, tutup buku, pajak, aset tetap | Akuntansi & Keuangan, Pajak, Pengeluaran, Anggaran |
| **Admin Penjualan & Sales** | Mengelola lead, quotation, SO, pengiriman, faktur, penagihan, dan komisi | CRM, Penjualan |
| **Staff Procurement / Pembelian** | Mengelola PR, RFQ, perbandingan vendor, PO, penerimaan barang, utang vendor | Pembelian, CRM (Pemasok) |
| **Kepala Gudang** | Mengelola stok multi-gudang, mutasi, transfer, batch/serial/expiry, stock opname | Persediaan & Gudang |
| **HR & Payroll Officer** | Mengelola data karyawan, absensi/shift, cuti, payroll, BPJS, PPh 21, KPI | HRM |
| **Project Manager** | Mengelola milestone, tugas, anggaran, dan biaya proyek | Manajemen Proyek, Dokumen |
| **IT / System Administrator** | Mengelola user, role/permission, cabang, backup, lisensi, dan integrasi API | Pengguna & Hak Akses, Perusahaan, Admin Sistem, Lisensi, Integrasi |

---

## 3. Spesifikasi Fungsional Lengkap (22 Modul)

Setiap modul di bawah memetakan **100% item fitur** dari `NEXORA_ERP_Feature_List.md`.

### Modul 1: Dashboard
- **Ringkasan Eksekutif**: Kondisi bisnis real-time, total pendapatan vs pengeluaran, ringkasan penjualan & pembelian, ringkasan laba/rugi bersih, saldo kas & seluruh rekening bank.
- **Kesehatan Operasional**: Ringkasan piutang usaha (AR) & utang usaha (AP) termasuk yang jatuh tempo, ringkasan nilai & status stok barang (termasuk stok kritis).
- **Visualisasi & Feed**: Grafik performa bisnis (pendapatan, biaya, arus kas), feed aktivitas terbaru lintas modul, panel notifikasi & pengingat penting.
- **Kontrol Filter**: Filter periode laporan (Hari Ini, Bulan Ini, Kuartal, Tahun Buku, Rentang Kustom) dan filter cabang (sesuai hak akses).

### Modul 2: Manajemen Perusahaan
- **Identitas**: Profil perusahaan, upload logo & identitas visual dokumen, alamat & kontak resmi.
- **Legalitas & Pajak**: NPWP, status PKP/Non-PKP, nomor pengukuhan PKP, informasi legalitas badan usaha.
- **Pengaturan Finansial & Waktu**: Mata uang dasar (default IDR + dukungan multi-currency), zona waktu (WIB/WITA/WIT), tahun buku (*fiscal year*), periode akuntansi bulanan.
- **Dokumen & Operasional**: Konfigurasi penomoran otomatis dokumen (prefix, format tanggal, reset bulanan/tahunan, sequence counter), template cetak dokumen & invoice, manajemen multi-cabang (*branch*), daftar rekening bank perusahaan.

### Modul 3: Manajemen Pengguna dan Hak Akses
- **Lifecycle Pengguna**: Daftar pengguna, tambah, ubah, nonaktifkan/aktifkan akun, penetapan cabang yang dapat diakses.
- **RBAC Granular**: Manajemen role & permission berbasis matriks 3 tingkat: **Modul → Menu → Tindakan** (`view`, `create`, `edit`, `delete`, `approve`, `export`, `print`).
- **Pembatasan Data Cabang**: Pembatasan akses data otomatis berdasarkan cabang yang diizinkan untuk pengguna tersebut.
- **Keamanan Akun**: Login/logout aman, manajemen sesi aktif (lihat & revoke sesi), reset kata sandi via token email, penguncian akun otomatis setelah percobaan gagal berulang, autentikasi dua faktor (**2FA TOTP**).
- **Audit**: Riwayat login (IP, user-agent, status) dan riwayat aktivitas pengguna.

### Modul 4: CRM dan Manajemen Relasi
- **Master Relasi**: Database pelanggan, database calon pelanggan (*lead*), database pemasok (*vendor*), multi-kontak per pelanggan/pemasok.
- **Segmentasi & Status**: Kategori & segmentasi pelanggan, pipeline status pelanggan & lead, daftar blokir (*blacklist*) pelanggan/pemasok (mencegah transaksi baru).
- **Interaksi & Histori**: Catatan pelanggan, riwayat komunikasi, timeline aktivitas terpadu, riwayat transaksi (penawaran, order, faktur, pembayaran).
- **Follow-up & Evaluasi**: Jadwal tindak lanjut (*follow-up*) dengan pengingat otomatis, skor evaluasi pelanggan & evaluasi performa pemasok, laporan aktivitas CRM.

### Modul 5: Manajemen Penjualan
- **Siklus Dokumen**: Penawaran harga (*Quotation*) → Pesanan Penjualan (*Sales Order*) → Pengiriman Barang (*Delivery Order*) → Faktur Penjualan (*Sales Invoice*) → Faktur Berulang (*Recurring Invoice*) → Retur Penjualan (*Sales Return*).
- **Harga, Diskon & Pajak**: Diskon per item produk maupun per transaksi (persen/nominal), perhitungan pajak penjualan otomatis (PPN/PPh).
- **Tim Penjualan**: Pengelolaan tenaga penjual (*salesperson*), skema & kalkulasi komisi tenaga penjual, penetapan & pemantauan target penjualan.
- **Pembayaran & Piutang**: Penerimaan pembayaran, pembayaran sebagian (*partial payment*), alokasi 1 pembayaran ke banyak faktur, manajemen piutang usaha, pemantauan faktur jatuh tempo.
- **Kontrol & Output**: Persetujuan transaksi penjualan (via Modul 14), riwayat transaksi per pelanggan, cetak PDF & ekspor dokumen, laporan penjualan lengkap.

### Modul 6: Manajemen Pembelian
- **Siklus Pengadaan**: Permintaan Pembelian (*Purchase Requisition / PR*) + persetujuan PR → Permintaan Penawaran Pemasok (*RFQ*) → Perbandingan Penawaran Pemasok (side-by-side matrix) → Pesanan Pembelian (*Purchase Order / PO*) → Penerimaan Barang (*Goods Receipt / GR*) → Faktur Pembelian (*Purchase Invoice*) → Retur Pembelian.
- **Keuangan Pembelian**: Pembayaran pemasok, pembayaran sebagian (*partial payment*), diskon & pajak pembelian (PPN Masukan, PPh 23).
- **Kontrol & Analisis**: Evaluasi pemasok (ketepatan waktu, kualitas, harga), pengendalian anggaran pembelian (cek sisa budget sebelum PO disetujui), pemantauan utang pemasok & faktur jatuh tempo, riwayat pembelian, cetak & ekspor dokumen, laporan pembelian.

### Modul 7: Manajemen Persediaan dan Gudang
- **Katalog Produk**: Data produk fisik & jasa, kategori produk, varian produk (ukuran/warna/dll), kode SKU & generator/scanner barcode, satuan barang (*Unit of Measurement / UoM*) beserta konversi satuan bertingkat (misal: 1 Karton = 12 Box = 144 Pcs).
- **Multi-Gudang & Mutasi**: Manajemen multi-gudang & lokasi rak, penerimaan stok, pengeluaran stok, penyesuaian stok (*stock adjustment*), transfer antar-gudang (dengan status in-transit), *stock opname* (hitung fisik vs sistem + jurnal selisih otomatis).
- **Pelacakan & Pengendalian**: Kartu stok (*stock card*), riwayat pergerakan stok, batas stok minimum & maksimum, notifikasi stok minimum, rekomendasi pemesanan ulang (*reorder point*).
- **Valuasi & Traceability**: Penilaian persediaan dengan metode **Moving Weighted Average** (rekomputasi HPP otomatis tiap penerimaan), manajemen batch/lot, manajemen nomor seri (*serial number*), pelacakan tanggal kedaluwarsa (*expiry date*).
- **Status Stok**: Pemisahan kuantitas **Tersedia (Available)**, **Dipesan (Reserved)**, **Rusak (Damaged)**, dan **Dikarantina (Quarantined)**.
- **Pelaporan**: Laporan posisi & valuasi persediaan, laporan mutasi stok.

### Modul 8: Akuntansi dan Keuangan
- **8.1 Akuntansi Umum**: Bagan Akun (*Chart of Accounts / COA*) hierarkis, jurnal umum, jurnal penjualan, jurnal pembelian, jurnal penerimaan kas, jurnal pengeluaran kas, jurnal penyesuaian, jurnal pembalik (*reversing*), jurnal berulang (*recurring*), jurnal otomatis dari seluruh transaksi operasional, jurnal manual, buku besar (*General Ledger*), buku pembantu (*Subsidiary Ledger* per pelanggan/pemasok), neraca saldo (*Trial Balance*), saldo awal akun, periode akuntansi, penguncian periode (*period lock*), proses tutup buku (*closing* bulanan/tahunan), persetujuan jurnal, audit trail akuntansi immutable.
- **8.2 Piutang dan Utang (AR/AP)**: Manajemen piutang & utang usaha, pencatatan pembayaran, pembayaran sebagian, alokasi pembayaran, analisis umur piutang (*AR Aging* 0-30/31-60/61-90/>90 hari), analisis umur utang (*AP Aging*), pengingat jatuh tempo, riwayat pembayaran, laporan AR/AP.
- **8.3 Kas dan Bank**: Manajemen kas kecil & rekening bank, transfer antar-rekening, penerimaan kas, pengeluaran kas, impor mutasi rekening bank, rekonsiliasi bank (pencocokan mutasi bank vs buku kas), proyeksi arus kas (*cash flow forecast*), riwayat & laporan kas/bank.
- **8.4 Laporan Keuangan**: Laporan Laba Rugi (*Income Statement*), Neraca (*Balance Sheet*), Laporan Arus Kas (*Cash Flow* metode langsung/tidak langsung), Laporan Perubahan Ekuitas, Buku Besar, Neraca Saldo, Laporan Posisi Keuangan, Laporan Realisasi Anggaran, seluruh laporan mendukung filter **per cabang** dan **per periode**.
- **8.5 Aset Tetap**: Database & kategori aset tetap, pendaftaran aset & nilai perolehan, metode penyusutan (Garis Lurus / *Straight-Line*, Saldo Menurun / *Declining Balance*), kalkulasi & jadwal penyusutan bulanan otomatis, integrasi posting jurnal penyusutan, pelepasan & penjualan aset (otomatis hitung laba/rugi pelepasan), riwayat & laporan aset tetap.

### Modul 9: Manajemen Pajak (Kepatuhan Indonesia)
- **Konfigurasi**: Pengaturan tarif pajak fleksibel (PPN, PPh 21, PPh 23, PPh Final 0.5%, dll).
- **Transaksi Pajak**: Pencatatan Pajak Masukan (pembelian) & Pajak Keluaran (penjualan), perhitungan pajak otomatis di transaksi, manajemen referensi Nomor Seri Faktur Pajak (NSFP).
- **Pelaporan**: Rekapitulasi pajak bulanan (PPN Kurang/Lebih Bayar), rekonsiliasi pajak terhadap buku besar, laporan pajak, ekspor data pajak (format CSV/XLSX siap impor e-Faktur / Coretax).

### Modul 10: Human Resource Management (HRM)
- **Master Karyawan & Organisasi**: Database karyawan, data pribadi & kontak darurat, arsip dokumen karyawan (KTP, NPWP, ijazah), struktur organisasi, jabatan & departemen, status kepegawaian (PKWT/PKWTT/Magang), kontrak kerja, riwayat pekerjaan/mutasi.
- **Kehadiran & Cuti**: Manajemen kehadiran, pengaturan shift, pencatatan keterlambatan & pulang lebih awal, perhitungan lembur (sesuai aturan ketenagakerjaan), absensi berbasis lokasi (GPS geofence) atau QR dinamis, pengajuan & persetujuan cuti, pencatatan izin & sakit.
- **Penggajian (Payroll)**: Komponen gaji pokok & tunjangan, potongan gaji, kalkulasi lembur, perhitungan otomatis **BPJS Kesehatan & BPJS Ketenagakerjaan** (JHT, JKK, JKM, JP — porsi perusahaan & karyawan), perhitungan **PPh 21** (TER / tarif progresif), generate slip gaji PDF, riwayat penggajian, integrasi auto-jurnal payroll ke Akuntansi.
- **Kinerja & Pengembangan**: Penilaian kinerja, KPI karyawan, catatan pelatihan karyawan, laporan HR.

### Modul 11: Manajemen Proyek
- **Struktur Proyek**: Pembuatan proyek, penetapan penanggung jawab (PM) & tim proyek, milestone proyek, tugas & subtugas, prioritas tugas, tenggat waktu, kalender proyek.
- **Keuangan Proyek**: Anggaran proyek, pencatatan biaya proyek (terhubung ke Pembelian & Pengeluaran), pemantauan progres (% selesai).
- **Kolaborasi & Kontrol**: Lampiran dokumen, komentar & diskusi tugas, persetujuan pekerjaan, laporan progres proyek, laporan biaya vs anggaran proyek.

### Modul 12: Manajemen Dokumen
- **Repositori**: Upload & download dokumen terpusat, kategori dokumen, tagging, pencarian full-text & metadata.
- **Kontrol Versi & Akses**: Manajemen versi dokumen (v1, v2, dst + riwayat perubahan), hak akses granular per dokumen/folder, alur persetujuan dokumen.
- **Kontrak & Retensi**: Manajemen kontrak, pengingat otomatis masa berlaku dokumen/kontrak, arsip digital.

### Modul 13: Manajemen Aset Operasional
- **Inventarisasi**: Database & kategori aset operasional, registrasi aset (barcode/QR tag), penempatan lokasi/cabang, penanggung jawab (*custodian*), pelacakan kondisi aset.
- **Pemeliharaan & Siklus Hidup**: Jadwal perawatan berkala, pencatatan pemeliharaan/perbaikan, transfer antar lokasi/penanggung jawab, penghapusan aset, riwayat penggunaan, laporan aset operasional.
- **Integrasi**: Sinkronisasi dua arah dengan Modul 8.5 (Aset Tetap Akuntansi).

### Modul 14: Workflow dan Persetujuan
- **Engine Persetujuan**: Alur persetujuan bertingkat (*multi-level approval*), konfigurasi aturan berdasarkan modul, role, dan **batas nominal transaksi**.
- **Cakupan Modul**: Persetujuan Pembelian (PR/PO), Penjualan (SO/Diskon besar), Pembayaran, Pengeluaran, Cuti, Dokumen, dan Jurnal Manual.
- **Operasional Approver**: Penentuan approver dinamis (atasan langsung / role tertentu), delegasi persetujuan sementara (saat cuti), daftar persetujuan tertunda (*Approval Inbox*), riwayat persetujuan lengkap, notifikasi persetujuan.

### Modul 15: Manajemen Pengeluaran
- **Pencatatan**: Pencatatan pengeluaran operasional, kategori pengeluaran, pengajuan *reimbursement* karyawan, pengelolaan *petty cash* (kas kecil).
- **Kontrol**: Persetujuan pengeluaran (via Modul 14), wajib lampiran bukti transaksi/struk, pengeluaran berulang (*recurring expenses*), pengendalian anggaran, alokasi biaya ke proyek, pelacakan status (Draft → Submitted → Approved → Paid), laporan pengeluaran.

### Modul 16: Manajemen Anggaran
- **Perencanaan**: Anggaran tahunan & bulanan berdasarkan departemen, proyek, operasional, penjualan, dan pembelian; alokasi anggaran per akun COA.
- **Kontrol & Analisis**: Alur persetujuan anggaran, pemantauan realisasi anggaran real-time, perbandingan anggaran vs aktual (*Budget vs Actual*), analisis selisih (*variance analysis*), notifikasi otomatis saat mendekati/melewati batas anggaran, laporan anggaran.

### Modul 17: Reporting dan Analytics
- **Laporan Standar Lintas Modul**: Dashboard eksekutif, laporan penjualan, pembelian, persediaan, keuangan, pajak, AR/AP, kas & bank, laba kotor, HR, proyek, dan pengeluaran.
- **Analisis Profitabilitas**: Analisis profitabilitas per produk, profitabilitas per pelanggan, analisis performa pemasok.
- **Fleksibilitas & Distribusi**: Filter & pengelompokan data dinamis, pembuat laporan kustom (*Custom Report Builder*), penjadwalan pengiriman laporan otomatis via email, ekspor **PDF**, **XLSX**, dan **CSV**.

### Modul 18: Notifikasi dan Pengingat
- **Multi-Channel**: Notifikasi dalam aplikasi (*in-app notification center*), email (SMTP/Resend), dan integrasi WhatsApp.
- **Pemicu Otomatis**: Pengingat stok minimum, faktur mendekati jatuh tempo, notifikasi faktur terlambat (*overdue*), permintaan & hasil persetujuan, jadwal pembayaran, masa berlaku kontrak/dokumen, tenggat tugas proyek, aktivitas pengguna penting.
- **Preferensi**: Pengaturan preferensi notifikasi per pengguna per channel.

### Modul 19: Administrasi Sistem
- **Konfigurasi Global**: Pengaturan sistem, regional & bahasa (ID/EN), format tanggal & angka, pengaturan SMTP.
- **Operasional & Keandalan**: Manajemen file & monitoring penggunaan penyimpanan, backup & restore database (integrasi Neon snapshot/pg_dump), penjadwalan backup otomatis, manajemen cache, mode pemeliharaan (*maintenance mode*).
- **Observabilitas**: Log aplikasi, audit log sistem, monitoring kesehatan sistem & status layanan, manajemen migrasi database & informasi pembaruan aplikasi.

### Modul 20: Manajemen Lisensi
- **Aktivasi & Verifikasi**: Aktivasi lisensi **online** (verifikasi ke license server) maupun **offline** (unggah file lisensi bertanda tangan digital **Ed25519**).
- **Identitas & Pembatasan**: Identitas instalasi unik (*installation fingerprint*), informasi edisi produk (Starter / Growth / Enterprise), batas jumlah pengguna aktif sesuai lisensi, pengaturan hak fitur (*feature gating*) berdasarkan edisi.
- **Lifecycle Lisensi**: Pemindahan instalasi, reaktivasi lisensi, riwayat aktivasi, status masa dukungan & pemeliharaan, informasi versi aplikasi yang tercakup.

### Modul 21: Integrasi dan API
- **Developer Platform**: Public REST API (`/api/v1/*`), manajemen API key (scoped & revocable), sistem Webhook keluar (event-driven + retry), dokumentasi API (OpenAPI/Scalar).
- **Konektor Eksternal**: Integrasi email, WhatsApp, payment gateway (Midtrans/Xendit), dan framework konektor aplikasi pihak ketiga.
- **Data Portability**: Impor data massal CSV & XLSX (dengan preview & validasi error per baris), ekspor data, impor mutasi rekening bank, fasilitas migrasi data awal (saldo awal COA, stok awal, master data), log integrasi & pemantauan status integrasi.

### Modul 22: Fitur Pengembangan Berikutnya (Post-V1 Roadmap)
Disiapkan secara arsitektural (extensible schema & module registry), dijadwalkan setelah 21 modul inti stabil:
- Point of Sale (POS)
- Manajemen Manufaktur, Bill of Materials (BOM), Work Order Produksi, Material Requirements Planning (MRP)
- Multi-cabang lanjutan & Multi-perusahaan penuh (konsolidasi grup)
- Integrasi E-Commerce & Marketplace (Tokopedia, Shopee, TikTok Shop)
- Manajemen Armada (*Fleet*) & Pemeliharaan Mesin
- CRM Lanjutan, Business Intelligence (BI), Visual Workflow Builder, dan Asisten AI untuk analisis bisnis.

---

## 4. Strategi Rilis Bertahap (Phasing)

| Fase Rilis | Cakupan Modul | Target Output |
| :--- | :--- | :--- |
| **Phase 0: Foundation** | Setup Next.js, Studio Admin template, shadcn/ui, `@tabler/icons-react`, Neon + Drizzle, Better Auth, CI/Lint guardrails | Kerangka aplikasi produksi siap dikembangkan tanpa utang teknis |
| **Phase 1: Core Platform** | Modul 2 (Perusahaan), Modul 3 (User & RBAC + 2FA), Modul 1 (Dashboard shell), Modul 19 (Admin dasar) | Auth, Multi-branch, RBAC, dan pengaturan perusahaan aktif |
| **Phase 2: Commercial & Inventory** | Modul 4 (CRM), Modul 7 (Persediaan & Gudang + Moving Weighted Average), Modul 5 (Penjualan), Modul 6 (Pembelian) | Siklus bisnis operasional lengkap dari Lead/PR hingga Invoice & Mutasi Stok |
| **Phase 3: Finance, Tax & Approval** | Modul 8 (Akuntansi, AR/AP, Kas/Bank, Laporan Keuangan, Aset Tetap), Modul 9 (Pajak), Modul 14 (Workflow), Modul 15 (Pengeluaran), Modul 16 (Anggaran) | Auto-journaling aktif penuh, laporan keuangan standar SAK EMKM, kepatuhan PPN/PPh |
| **Phase 4: People, Projects & Assets** | Modul 10 (HRM + Payroll BPJS/PPh 21), Modul 11 (Proyek), Modul 12 (Dokumen), Modul 13 (Aset Operasional) | Operasional internal SDM, proyek, dokumen, dan aset terintegrasi |
| **Phase 5: Intelligence, API & Licensing** | Modul 17 (Reporting & Custom Builder), Modul 18 (Notifikasi Email/WA), Modul 19 (Backup/Monitoring), Modul 20 (Lisensi Ed25519), Modul 21 (REST API & Webhook) | ERP siap produksi & distribusi komersial |
| **Phase 6: Next-Gen Expansion** | Modul 22 (POS, Manufaktur/BOM, Marketplace, BI, AI Assistant) | Ekspansi vertikal industri |

---

## 5. Non-Functional Requirements (NFR)

- **Performa**: TTFB dashboard < 500ms, tabel data 50.000+ baris tetap responsif dengan server-side pagination/sorting/filtering, laporan buku besar 1 tahun tergenerate < 3 detik.
- **Akurasi**: Presisi 100% tanpa floating-point drift; balance sheet selalu seimbang (`Aset = Liabilitas + Ekuitas`).
- **Aksesibilitas**: Memenuhi WCAG 2.2 Level AA (kontras warna Emerald pada light/dark mode, navigasi keyboard penuh untuk data entry cepat).
- **Lokalisasi**: Mendukung Bahasa Indonesia (default) dan Bahasa Inggris, format mata uang `Rp 1.250.000,00`, zona waktu WIB/WITA/WIT.

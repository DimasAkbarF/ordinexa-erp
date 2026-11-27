# Security, RBAC, Audit & Licensing Architecture — NEXORA ERP

Sebagai sistem ERP yang menyimpan data keuangan, perpajakan, gaji karyawan (PII: NIK, NPWP, rekening bank), dan kontrol kas, keamanan NEXORA ERP dibangun dengan prinsip **Defense-in-Depth** dan **Zero Trust pada sisi client**.

---

## 1. Autentikasi & Keamanan Akun (Modul 3)

- **Password Hashing**: `scrypt` / `Argon2id` (melalui Better Auth) dengan kebijakan kata sandi minimal 10 karakter (kombinasi huruf besar, kecil, angka, simbol).
- **Manajemen Sesi**: Session cookie `HttpOnly`, `Secure`, `SameSite=Lax`, rolling expiration + idle timeout (default 8 jam, dapat diatur di Admin Sistem). Pengguna/Admin dapat melihat daftar perangkat aktif dan melakukan *Revoke Session* seketika.
- **Account Lockout**: Setelah 5 kali gagal login berturut-turut dalam 15 menit, akun dikunci otomatis selama 30 menit (atau sampai di-unlock Admin) dan tercatat di `login_histories`.
- **Autentikasi Dua Faktor (2FA TOTP)**: Wajib/opsional per role (direkomendasikan **wajib** untuk Super Admin, Direktur, dan Manajer Keuangan). Secret TOTP dan 10 recovery codes disimpan terenkripsi (`AES-256-GCM`) di database.
- **Reset Kata Sandi**: Token acak sekali pakai (berlaku 30 menit, disimpan sebagai hash) dikirim lewat email; mereset password otomatis mencabut seluruh sesi aktif lainnya.

---

## 2. Otorisasi: Granular RBAC + Multi-Branch ABAC

Setiap aksi di server melewati 3 lapisan pengecekan:

```mermaid
flowchart LR
    REQ["Request / Server Action"] --> L1["1. Session & Account Active Check"]
    L1 --> L2["2. License Edition & Feature Gate"]
    L2 --> L3["3. RBAC Permission Check\n(module : menu : action)"]
    L3 --> L4["4. Branch Scope Check\n(branch_id IN user_branches)"]
    L4 --> EXEC["Execute Domain Service"]
```

### Matriks Permission 3 Tingkat
Format permission: `<module>:<menu>:<action>`
- **Actions standar**: `view`, `create`, `edit`, `delete`, `approve`, `post`, `void`, `export`, `print`.
- **Contoh**: `accounting:journals:post`, `hrm:payroll:view`, `sales:invoices:void`, `settings:license:edit`.
- **Isolasi PII HRM**: Hak akses ke data gaji (`hrm:payroll:*`) dan dokumen pribadi karyawan dipisahkan secara ketat dari akses direktori karyawan umum (`hrm:employees:view`).

### Segregation of Duties (Pemisahan Tugas)
- Pembuat transaksi (`created_by`) tidak boleh menyetujui transaksinya sendiri pada Modul 14 (Workflow Approval).
- Pencatat transaksi kas tidak boleh menghapus/mengubah audit log.

---

## 3. Integritas Finansial & Audit Trail Immutable

1. **Append-Only Audit Log (`audit_logs`)**:
   - Mencatat `who` (`user_id`), `when` (`created_at`), `where` (`ip_address`, `branch_id`), `what` (`module`, `entity_type`, `entity_id`, `action`), dan `diff` (`before_json`, `after_json`).
   - Tidak ada endpoint/action untuk `UPDATE` atau `DELETE` baris di `audit_logs`.
2. **Penguncian Periode Akuntansi (`accounting_periods`)**:
   - Tanggal transaksi yang jatuh pada periode `LOCKED` atau `CLOSED` ditolak di level service engine sebelum menyentuh tabel jurnal.
3. **Enkripsi Data Sensitif at-Rest**:
   - Kredensial pihak ketiga yang disimpan perusahaan (SMTP password, API key WhatsApp, Payment Gateway server key, 2FA TOTP secret) dienkripsi menggunakan **AES-256-GCM** dengan master key dari environment variable `ENCRYPTION_KEY` (tidak pernah disimpan plaintext di Neon).

---

## 4. Proteksi OWASP Top 10 & Aplikasi Web

- **SQL Injection**: 100% query menggunakan parameterized query Drizzle ORM; dilarang interpolasi string pada `sql.raw()`.
- **XSS & CSP**: Output React ter-escape otomatis; konten HTML pada template invoice disanitasi ketat; header keamanan (`Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Strict-Transport-Security`) dipasang di `next.config.ts`.
- **CSRF**: Server Actions Next.js memiliki proteksi Origin/Host bawaan; sesi cookie `SameSite=Lax`.
- **IDOR (Insecure Direct Object Reference)**: Setiap query berdasarkan `:id` wajib menyertakan kondisi `and(eq(table.id, id), eq(table.companyId, ctx.companyId), inArray(table.branchId, ctx.allowedBranchIds))`.
- **Upload File Aman (Modul 12 & 15)**: Validasi MIME type + magic bytes + batas ukuran file (misal maks 10MB), rename file ke UUID, simpan di private bucket R2/Blob, dan sajikan hanya melalui **pre-signed URL berdurasi pendek (5 menit)** setelah cek hak akses dokumen.

---

## 5. Arsitektur Keamanan Lisensi — Online & Offline (Modul 20)

Mendukung skenario deployment cloud maupun on-premise/private server dengan keamanan kriptografi asimetris **Ed25519**.

### Format File Lisensi (`.nexoralic` / JSON)
```json
{
  "payload": {
    "licenseId": "LIC-2026-00089",
    "customerName": "PT Maju Bersama Nusantara",
    "installationId": "sha256-fingerprint-instansi",
    "edition": "ENTERPRISE",
    "maxUsers": 50,
    "modules": ["dashboard", "crm", "sales", "purchasing", "inventory", "accounting", "tax", "hrm", "projects", "documents", "assets", "workflow", "expenses", "budgets", "reports", "notifications", "api"],
    "issuedAt": "2026-11-28T00:00:00Z",
    "expiresAt": "2027-11-28T00:00:00Z",
    "supportUntil": "2027-11-28T00:00:00Z",
    "maxVersion": "1.x"
  },
  "signature": "<base64-ed25519-signature>"
}
```

### Mekanisme Verifikasi
- **Private Key Ed25519**: Hanya tersimpan di server penerbit lisensi vendor NEXORA (tidak pernah ada di repositori aplikasi).
- **Public Key Ed25519**: Tertanam di aplikasi NEXORA ERP untuk memverifikasi keabsahan tanda tangan file lisensi **secara offline tanpa butuh internet**.
- **Aktivasi Online**: Mengirim `licenseKey` + `installationId` ke server lisensi via HTTPS untuk mengunduh payload bertanda tangan dan menyimpan histori aktivasi.
- **Penegakan Batas Lisensi**:
  - **Batas Pengguna**: Saat menambah/mengaktifkan user baru, sistem mengecek `COUNT(active_users) < license.maxUsers`.
  - **Feature Gating**: Menu & Server Action modul tertentu hanya aktif jika nama modul tercantum di `license.modules`.
  - **Grace Period**: Jika lisensi kedaluwarsa, sistem memberi masa tenggang 14 hari (read-write dengan banner peringatan) sebelum beralih ke **Read-Only Mode** (data tetap aman & bisa diekspor, tidak dikunci permanen).

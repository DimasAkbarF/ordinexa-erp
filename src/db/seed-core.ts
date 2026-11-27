import { config } from "dotenv";
import { getDb } from "./index";
import { branches, companies, permissions, roles } from "./schema";

config({ path: ".env.local" });
config();

const DEFAULT_ROLES = [
  { code: "SUPER_ADMIN", name: "Super Administrator", description: "Akses penuh seluruh modul dan cabang" },
  { code: "OWNER_DIRECTOR", name: "Pemilik / Direktur", description: "Pemantauan eksekutif & persetujuan nominal besar" },
  { code: "FINANCE_MANAGER", name: "Manajer Keuangan", description: "Kontrol akuntansi, kas/bank, pajak & anggaran" },
  { code: "ACCOUNTANT", name: "Akuntan", description: "Operasional jurnal, buku besar, AR/AP & rekonsiliasi" },
  { code: "SALES_MANAGER", name: "Manajer Penjualan", description: "Kontrol CRM, target, komisi & approval penjualan" },
  { code: "SALES_STAFF", name: "Staf Penjualan", description: "Operasional quotation, SO, pengiriman & faktur" },
  { code: "PROCUREMENT_STAFF", name: "Staf Pembelian", description: "Operasional PR, RFQ, PO & faktur pemasok" },
  { code: "WAREHOUSE_MANAGER", name: "Kepala Gudang", description: "Kontrol stok multi-gudang, mutasi & stock opname" },
  { code: "HR_PAYROLL", name: "HR & Payroll", description: "Pengelolaan karyawan, absensi, cuti, BPJS & PPh 21" },
  { code: "PROJECT_MANAGER", name: "Manajer Proyek", description: "Pengelolaan milestone, tugas & biaya proyek" },
];

const CORE_PERMISSIONS = [
  { module: "company", menu: "profile", action: "view", description: "Lihat profil perusahaan" },
  { module: "company", menu: "profile", action: "edit", description: "Ubah profil & legalitas perusahaan" },
  { module: "company", menu: "branches", action: "view", description: "Lihat daftar cabang" },
  { module: "company", menu: "branches", action: "create", description: "Tambah cabang baru" },
  { module: "company", menu: "branches", action: "edit", description: "Ubah data cabang" },
  { module: "users", menu: "accounts", action: "view", description: "Lihat daftar pengguna" },
  { module: "users", menu: "accounts", action: "create", description: "Tambah pengguna baru" },
  { module: "users", menu: "accounts", action: "edit", description: "Ubah pengguna & status aktif" },
  { module: "users", menu: "roles", action: "view", description: "Lihat matriks role & permission" },
  { module: "users", menu: "roles", action: "edit", description: "Ubah izin role" },
];

async function seedCore() {
  const db = getDb();

  const [company] = await db
    .insert(companies)
    .values({
      name: "PT Nusantara Maju Bersama",
      legalName: "PT Nusantara Maju Bersama",
      npwp: "01.234.567.8-012.000",
      isPkp: true,
      baseCurrency: "IDR",
      timezone: "Asia/Jakarta",
      fiscalYearStartMonth: 1,
    })
    .returning();

  await db
    .insert(branches)
    .values({
      companyId: company.id,
      code: "HQ-JKT",
      name: "Kantor Pusat — Jakarta",
      isHeadquarters: true,
      isActive: true,
    })
    .onConflictDoNothing();

  for (const role of DEFAULT_ROLES) {
    await db
      .insert(roles)
      .values({
        companyId: company.id,
        code: role.code,
        name: role.name,
        description: role.description,
        isSystem: true,
      })
      .onConflictDoNothing();
  }

  for (const perm of CORE_PERMISSIONS) {
    await db.insert(permissions).values(perm).onConflictDoNothing();
  }

  console.log(`Seed Phase 1 selesai untuk perusahaan: ${company.name} (${company.id})`);
}

seedCore().catch((err) => {
  console.error("Gagal menjalankan seedCore:", err);
  process.exit(1);
});

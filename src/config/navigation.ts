import {
  type Icon,
  IconBell,
  IconBook2,
  IconBuildingBank,
  IconBuildingFactory2,
  IconBuildingSkyscraper,
  IconChartBar,
  IconChartPie,
  IconChecks,
  IconFileInvoice,
  IconFiles,
  IconFolders,
  IconGitBranch,
  IconIdBadge2,
  IconKey,
  IconLayoutDashboard,
  IconPackages,
  IconPlugConnected,
  IconReceipt2,
  IconReceiptTax,
  IconReportMoney,
  IconSettings,
  IconShieldLock,
  IconShoppingCart,
  IconTool,
  IconUsersGroup,
  IconWallet,
} from "@tabler/icons-react";

export interface NavItem {
  title: string;
  href: string;
  icon: Icon;
  moduleId: string;
  phase: number;
  badge?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NEXORA_NAV_GROUPS: NavGroup[] = [
  {
    label: "Utama",
    items: [
      { title: "Dashboard", href: "/", icon: IconLayoutDashboard, moduleId: "dashboard", phase: 1 },
      { title: "Approval Inbox", href: "/approvals", icon: IconChecks, moduleId: "workflow", phase: 4 },
      { title: "Notifikasi", href: "/notifications", icon: IconBell, moduleId: "notifications", phase: 6 },
    ],
  },
  {
    label: "Komersial & Gudang",
    items: [
      { title: "CRM & Relasi", href: "/crm", icon: IconUsersGroup, moduleId: "crm", phase: 2 },
      { title: "Penjualan", href: "/sales", icon: IconReceipt2, moduleId: "sales", phase: 3 },
      { title: "Pembelian", href: "/purchasing", icon: IconShoppingCart, moduleId: "purchasing", phase: 3 },
      { title: "Persediaan & Gudang", href: "/inventory", icon: IconPackages, moduleId: "inventory", phase: 2 },
    ],
  },
  {
    label: "Keuangan & Pajak",
    items: [
      { title: "Akuntansi Umum", href: "/accounting", icon: IconBook2, moduleId: "accounting", phase: 4 },
      { title: "Piutang & Utang", href: "/accounting/receivables", icon: IconFileInvoice, moduleId: "ar_ap", phase: 4 },
      { title: "Kas & Bank", href: "/accounting/cash-bank", icon: IconBuildingBank, moduleId: "cash_bank", phase: 4 },
      {
        title: "Laporan Keuangan",
        href: "/accounting/statements",
        icon: IconReportMoney,
        moduleId: "statements",
        phase: 4,
      },
      {
        title: "Aset Tetap",
        href: "/accounting/fixed-assets",
        icon: IconBuildingFactory2,
        moduleId: "fixed_assets",
        phase: 4,
      },
      { title: "Manajemen Pajak", href: "/tax", icon: IconReceiptTax, moduleId: "tax", phase: 4 },
      { title: "Pengeluaran", href: "/expenses", icon: IconWallet, moduleId: "expenses", phase: 4 },
      { title: "Anggaran", href: "/budgets", icon: IconChartPie, moduleId: "budgets", phase: 4 },
    ],
  },
  {
    label: "SDM, Proyek & Operasional",
    items: [
      { title: "HRM & Payroll", href: "/hrm", icon: IconIdBadge2, moduleId: "hrm", phase: 5 },
      { title: "Manajemen Proyek", href: "/projects", icon: IconFolders, moduleId: "projects", phase: 5 },
      { title: "Dokumen", href: "/documents", icon: IconFiles, moduleId: "documents", phase: 5 },
      { title: "Aset Operasional", href: "/assets", icon: IconTool, moduleId: "assets", phase: 5 },
      { title: "Laporan & Analitik", href: "/reports", icon: IconChartBar, moduleId: "reports", phase: 6 },
    ],
  },
  {
    label: "Sistem & Administrasi",
    items: [
      { title: "Perusahaan & Cabang", href: "/company", icon: IconBuildingSkyscraper, moduleId: "company", phase: 1 },
      { title: "Pengguna & Akses", href: "/users", icon: IconShieldLock, moduleId: "users", phase: 1 },
      { title: "Alur Persetujuan", href: "/approvals/rules", icon: IconGitBranch, moduleId: "workflow", phase: 4 },
      { title: "Admin Sistem", href: "/settings", icon: IconSettings, moduleId: "system", phase: 6 },
      { title: "Lisensi", href: "/settings/license", icon: IconKey, moduleId: "license", phase: 6 },
      { title: "Integrasi & API", href: "/settings/api-keys", icon: IconPlugConnected, moduleId: "api", phase: 6 },
    ],
  },
];

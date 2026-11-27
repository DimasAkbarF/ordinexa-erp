# Navigation Map, Routes & Default RBAC Matrix — NEXORA ERP

Dokumen ini menjadi acuan tunggal untuk struktur **Sidebar**, **URL Route Next.js**, ikon **`@tabler/icons-react`**, dan **Seeder Default Role RBAC**.

---

## 1. Struktur Sidebar & Peta URL Route (21 Modul Inti)

Seluruh route berada di bawah `src/app/(dashboard)/`. Ikon memakai **`@tabler/icons-react`** (0 `lucide-react`).

### Grup 1: Utama
| Menu | Route | Tabler Icon | Modul |
| :--- | :--- | :--- | :---: |
| Dashboard | `/` | `IconLayoutDashboard` | 1 |
| Approval Inbox | `/approvals` | `IconChecks` | 14 |
| Notifikasi | `/notifications` | `IconBell` | 18 |

### Grup 2: Komersial & Gudang
| Menu | Sub-Menu / Route | Tabler Icon | Modul |
| :--- | :--- | :--- | :---: |
| **CRM** | `/crm/customers`, `/crm/leads`, `/crm/suppliers`, `/crm/activities`, `/crm/evaluations` | `IconUsersGroup` | 4 |
| **Penjualan** | `/sales/quotations`, `/sales/orders`, `/sales/deliveries`, `/sales/invoices`, `/sales/recurring`, `/sales/returns`, `/sales/payments`, `/sales/commissions` | `IconReceipt2` | 5 |
| **Pembelian** | `/purchasing/requisitions`, `/purchasing/rfq`, `/purchasing/orders`, `/purchasing/receipts`, `/purchasing/invoices`, `/purchasing/returns`, `/purchasing/payments` | `IconShoppingCart` | 6 |
| **Persediaan** | `/inventory/products`, `/inventory/warehouses`, `/inventory/movements`, `/inventory/transfers`, `/inventory/adjustments`, `/inventory/opname`, `/inventory/stock-card`, `/inventory/batches` | `IconPackages` | 7 |

### Grup 3: Keuangan & Pajak
| Menu | Sub-Menu / Route | Tabler Icon | Modul |
| :--- | :--- | :--- | :---: |
| **Akuntansi** | `/accounting/coa`, `/accounting/journals`, `/accounting/ledger`, `/accounting/trial-balance`, `/accounting/periods`, `/accounting/closing` | `IconBook2` | 8.1 |
| **Piutang & Utang** | `/accounting/receivables`, `/accounting/payables`, `/accounting/aging` | `IconFileInvoice` | 8.2 |
| **Kas & Bank** | `/accounting/cash-bank`, `/accounting/transfers`, `/accounting/reconciliation`, `/accounting/cashflow-forecast` | `IconBuildingBank` | 8.3 |
| **Laporan Keuangan** | `/accounting/statements/profit-loss`, `/accounting/statements/balance-sheet`, `/accounting/statements/cash-flow`, `/accounting/statements/equity` | `IconReportMoney` | 8.4 |
| **Aset Tetap** | `/accounting/fixed-assets`, `/accounting/depreciation` | `IconBuildingFactory2` | 8.5 |
| **Pajak** | `/tax/rates`, `/tax/transactions`, `/tax/faktur-pajak`, `/tax/reconciliation` | `IconReceiptTax` | 9 |
| **Pengeluaran** | `/expenses`, `/expenses/reimbursements`, `/expenses/petty-cash` | `IconWallet` | 15 |
| **Anggaran** | `/budgets`, `/budgets/realization`, `/budgets/variance` | `IconChartPie` | 16 |

### Grup 4: SDM, Proyek & Operasional
| Menu | Sub-Menu / Route | Tabler Icon | Modul |
| :--- | :--- | :--- | :---: |
| **HRM** | `/hrm/employees`, `/hrm/organization`, `/hrm/attendance`, `/hrm/leaves`, `/hrm/payroll`, `/hrm/performance`, `/hrm/trainings` | `IconIdBadge2` | 10 |
| **Proyek** | `/projects`, `/projects/[id]/tasks`, `/projects/[id]/calendar`, `/projects/[id]/budget` | `IconFolders` | 11 |
| **Dokumen** | `/documents`, `/documents/contracts`, `/documents/archive` | `IconFiles` | 12 |
| **Aset Operasional** | `/assets`, `/assets/maintenance`, `/assets/transfers` | `IconTool` | 13 |
| **Laporan & Analitik** | `/reports`, `/reports/profitability`, `/reports/builder`, `/reports/schedules` | `IconChartBar` | 17 |

### Grup 5: Sistem & Administrasi
| Menu | Sub-Menu / Route | Tabler Icon | Modul |
| :--- | :--- | :--- | :---: |
| **Perusahaan & Cabang** | `/company/profile`, `/company/branches`, `/company/bank-accounts`, `/company/numbering`, `/company/templates` | `IconBuildingSkyscraper` | 2 |
| **Pengguna & Akses** | `/users`, `/users/roles`, `/users/sessions`, `/users/activity` | `IconShieldLock` | 3 |
| **Alur Persetujuan** | `/approvals/rules`, `/approvals/delegations` | `IconGitBranch` | 14 |
| **Admin Sistem** | `/settings/general`, `/settings/smtp`, `/settings/backups`, `/settings/audit-logs`, `/settings/health` | `IconSettings` | 19 |
| **Lisensi** | `/settings/license` | `IconKey` | 20 |
| **Integrasi & API** | `/settings/api-keys`, `/settings/webhooks`, `/settings/integrations`, `/settings/import-export` | `IconPlugConnected` | 21 |

---

## 2. Matriks Default RBAC Roles (Seeder Phase 1)

Kode akses: `Full` (view/create/edit/delete/approve/export), `Ops` (view/create/edit/print), `View` (read-only), `-` (tidak ada akses).

| Role Default | Scope Cabang | Dash | CRM | Sales | Purch | Inv | Acc & Tax | Exp & Bud | HRM | Proj & Doc | Assets | Workflow | Admin/API/Lic |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `SUPER_ADMIN` | Semua Cabang | Full | Full | Full | Full | Full | Full | Full | Full | Full | Full | Full | Full |
| `OWNER_DIRECTOR` | Semua Cabang | View | View | Approve | Approve | View | View/App | Approve | View/App | View | View | Approve | View |
| `FINANCE_MANAGER` | Semua / Assigned | View | View | View/App | View/App | View | Full | Full | Payroll | View | Full | Approve | - |
| `ACCOUNTANT` | Assigned | View | View | View | View | View | Ops | Ops | - | - | Ops | - | - |
| `SALES_MANAGER` | Assigned | View | Full | Full | - | View | AR View | Ops | - | View | - | Approve | - |
| `SALES_STAFF` | Assigned | View | Ops | Ops | - | View | - | Reimb | - | - | - | - | - |
| `PROCUREMENT_STAFF` | Assigned | View | Supplier | - | Ops | View | AP View | Ops | - | - | - | - | - |
| `WAREHOUSE_MANAGER` | Assigned | View | - | DO Ops | GR Ops | Full | - | - | - | - | Ops | Approve | - |
| `HR_PAYROLL` | Semua / Assigned | View | - | - | - | - | - | Reimb | Full | Docs | - | Approve | - |
| `PROJECT_MANAGER` | Assigned | View | View | - | PR Ops | View | - | Proj Exp | - | Full | View | Approve | - |

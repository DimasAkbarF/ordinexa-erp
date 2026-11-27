import {
  boolean,
  date,
  index,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { branches, companies, companyBankAccounts, users } from "./core";
import { partners } from "./crm";

// ============================================================================
// MODUL 8: AKUNTANSI, AR/AP, KAS/BANK, ASET TETAP & MODUL 9: PAJAK
// ============================================================================

export const chartOfAccounts = pgTable(
  "chart_of_accounts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id"),
    code: text("code").notNull(),
    name: text("name").notNull(),
    type: text("type").notNull(), // ASSET | LIABILITY | EQUITY | REVENUE | COGS | EXPENSE
    normalBalance: text("normal_balance").notNull(), // DEBIT | CREDIT
    isHeader: boolean("is_header").notNull().default(false),
    isSystem: boolean("is_system").notNull().default(false),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("coa_company_code_uidx").on(table.companyId, table.code)],
);

export const accountingPeriods = pgTable(
  "accounting_periods",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    fiscalYear: integer("fiscal_year").notNull(),
    periodMonth: integer("period_month").notNull(), // 1..12
    startDate: date("start_date").notNull(),
    endDate: date("end_date").notNull(),
    status: text("status").notNull().default("OPEN"), // OPEN | LOCKED | CLOSED
    closedAt: timestamp("closed_at", { withTimezone: true }),
    closedBy: text("closed_by").references(() => users.id, { onDelete: "set null" }),
  },
  (table) => [uniqueIndex("acc_periods_company_ym_uidx").on(table.companyId, table.fiscalYear, table.periodMonth)],
);

/** Immutable saat berstatus POSTED */
export const journalEntries = pgTable(
  "journal_entries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "restrict" }),
    periodId: uuid("period_id")
      .notNull()
      .references(() => accountingPeriods.id, { onDelete: "restrict" }),
    journalNo: text("journal_no").notNull(),
    journalType: text("journal_type").notNull(), // GENERAL | SALES | PURCHASE | CASH_IN | CASH_OUT | ADJUSTMENT | REVERSING | RECURRING | CLOSING
    entryDate: date("entry_date").notNull(),
    description: text("description").notNull(),
    sourceModule: text("source_module"),
    sourceId: text("source_id"),
    status: text("status").notNull().default("DRAFT"), // DRAFT | PENDING_APPROVAL | POSTED | REVERSED
    reversedById: uuid("reversed_by_id"),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    approvedBy: text("approved_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("journal_entries_no_uidx").on(table.companyId, table.journalNo),
    index("journal_entries_branch_date_idx").on(table.companyId, table.branchId, table.entryDate, table.status),
  ],
);

export const journalLines = pgTable(
  "journal_lines",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    journalEntryId: uuid("journal_entry_id")
      .notNull()
      .references(() => journalEntries.id, { onDelete: "cascade" }),
    coaId: uuid("coa_id")
      .notNull()
      .references(() => chartOfAccounts.id, { onDelete: "restrict" }),
    partnerId: uuid("partner_id").references(() => partners.id, { onDelete: "set null" }),
    description: text("description"),
    debit: numeric("debit", { precision: 18, scale: 2 }).notNull().default("0.00"),
    credit: numeric("credit", { precision: 18, scale: 2 }).notNull().default("0.00"),
  },
  (table) => [
    index("journal_lines_coa_idx").on(table.coaId, table.journalEntryId),
    index("journal_lines_partner_idx").on(table.partnerId),
  ],
);

export const payments = pgTable(
  "payments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "restrict" }),
    partnerId: uuid("partner_id")
      .notNull()
      .references(() => partners.id, { onDelete: "restrict" }),
    bankAccountId: uuid("bank_account_id").references(() => companyBankAccounts.id, { onDelete: "restrict" }),
    paymentNo: text("payment_no").notNull(),
    direction: text("direction").notNull(), // INBOUND_AR | OUTBOUND_AP
    paymentDate: date("payment_date").notNull(),
    amount: numeric("amount", { precision: 18, scale: 2 }).notNull(),
    referenceNo: text("reference_no"),
    journalEntryId: uuid("journal_entry_id").references(() => journalEntries.id, { onDelete: "set null" }),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("payments_no_uidx").on(table.companyId, table.paymentNo)],
);

export const fixedAssets = pgTable(
  "fixed_assets",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "restrict" }),
    assetCode: text("asset_code").notNull(),
    name: text("name").notNull(),
    category: text("category").notNull(),
    acquisitionDate: date("acquisition_date").notNull(),
    acquisitionCost: numeric("acquisition_cost", { precision: 18, scale: 2 }).notNull(),
    salvageValue: numeric("salvage_value", { precision: 18, scale: 2 }).notNull().default("0.00"),
    usefulLifeMonths: integer("useful_life_months").notNull(),
    depreciationMethod: text("depreciation_method").notNull().default("STRAIGHT_LINE"), // STRAIGHT_LINE | DECLINING_BALANCE
    accumulatedDepreciation: numeric("accumulated_depreciation", { precision: 18, scale: 2 }).notNull().default("0.00"),
    status: text("status").notNull().default("ACTIVE"), // ACTIVE | DISPOSED | SOLD
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("fixed_assets_code_uidx").on(table.companyId, table.assetCode)],
);

export const taxRates = pgTable(
  "tax_rates",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    code: text("code").notNull(), // PPN_11, PPH_23_2, PPH_FINAL_05
    name: text("name").notNull(),
    taxType: text("tax_type").notNull(), // PPN | PPH
    ratePct: numeric("rate_pct", { precision: 7, scale: 4 }).notNull(),
    isActive: boolean("is_active").notNull().default(true),
  },
  (table) => [uniqueIndex("tax_rates_code_uidx").on(table.companyId, table.code)],
);

export const taxTransactions = pgTable(
  "tax_transactions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "restrict" }),
    taxRateId: uuid("tax_rate_id")
      .notNull()
      .references(() => taxRates.id, { onDelete: "restrict" }),
    direction: text("direction").notNull(), // INPUT | OUTPUT
    fakturPajakNo: text("faktur_pajak_no"),
    taxDate: date("tax_date").notNull(),
    dppAmount: numeric("dpp_amount", { precision: 18, scale: 2 }).notNull(),
    taxAmount: numeric("tax_amount", { precision: 18, scale: 2 }).notNull(),
    partnerId: uuid("partner_id").references(() => partners.id, { onDelete: "set null" }),
    refType: text("ref_type"),
    refId: text("ref_id"),
    isReconciled: boolean("is_reconciled").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("tax_transactions_date_idx").on(table.companyId, table.taxDate, table.direction)],
);

import {
  boolean,
  date,
  index,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { chartOfAccounts } from "./accounting";
import { branches, companies, roles, users } from "./core";

// ============================================================================
// MODUL 14: WORKFLOW & PERSETUJUAN, MODUL 15: PENGELUARAN, MODUL 16: ANGGARAN
// ============================================================================

export const approvalRules = pgTable(
  "approval_rules",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    module: text("module").notNull(), // sales | purchasing | expenses | journals | leaves | documents
    name: text("name").notNull(),
    minAmount: numeric("min_amount", { precision: 18, scale: 2 }).notNull().default("0.00"),
    maxAmount: numeric("max_amount", { precision: 18, scale: 2 }),
    stepOrder: integer("step_order").notNull().default(1),
    approverRoleId: uuid("approver_role_id").references(() => roles.id, { onDelete: "set null" }),
    isActive: boolean("is_active").notNull().default(true),
  },
  (table) => [index("approval_rules_company_module_idx").on(table.companyId, table.module)],
);

export const approvalDelegations = pgTable(
  "approval_delegations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    fromUserId: text("from_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    toUserId: text("to_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    startDate: date("start_date").notNull(),
    endDate: date("end_date").notNull(),
    reason: text("reason"),
    isActive: boolean("is_active").notNull().default(true),
  },
  (table) => [index("approval_delegations_from_idx").on(table.fromUserId, table.startDate, table.endDate)],
);

export const approvalRequests = pgTable(
  "approval_requests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "restrict" }),
    module: text("module").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    documentNo: text("document_no").notNull(),
    amount: numeric("amount", { precision: 18, scale: 2 }).notNull().default("0.00"),
    requesterId: text("requester_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    currentStep: integer("current_step").notNull().default(1),
    status: text("status").notNull().default("PENDING_APPROVAL"), // PENDING_APPROVAL | APPROVED | REJECTED
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("approval_requests_status_idx").on(table.companyId, table.status)],
);

export const expenses = pgTable(
  "expenses",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "restrict" }),
    expenseNo: text("expense_no").notNull(),
    expenseType: text("expense_type").notNull(), // OPERATIONAL | REIMBURSEMENT | PETTY_CASH
    categoryName: text("category_name").notNull(),
    coaId: uuid("coa_id").references(() => chartOfAccounts.id, { onDelete: "set null" }),
    expenseDate: date("expense_date").notNull(),
    amount: numeric("amount", { precision: 18, scale: 2 }).notNull(),
    receiptUrl: text("receipt_url"),
    description: text("description").notNull(),
    status: text("status").notNull().default("DRAFT"), // DRAFT | PENDING_APPROVAL | APPROVED | PAID | REJECTED
    submittedBy: text("submitted_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("expenses_branch_date_idx").on(table.companyId, table.branchId, table.expenseDate)],
);

export const budgets = pgTable(
  "budgets",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id").references(() => branches.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    scopeType: text("scope_type").notNull(), // DEPARTMENT | PROJECT | OPERATIONAL | SALES | PURCHASING
    fiscalYear: integer("fiscal_year").notNull(),
    periodMonth: integer("period_month"), // null = tahunan
    coaId: uuid("coa_id").references(() => chartOfAccounts.id, { onDelete: "set null" }),
    allocatedAmount: numeric("allocated_amount", { precision: 18, scale: 2 }).notNull(),
    alertThresholdPct: numeric("alert_threshold_pct", { precision: 7, scale: 4 }).notNull().default("85.0000"),
    status: text("status").notNull().default("DRAFT"), // DRAFT | PENDING_APPROVAL | APPROVED
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("budgets_company_year_idx").on(table.companyId, table.fiscalYear)],
);

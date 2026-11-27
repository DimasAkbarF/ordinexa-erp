import {
  boolean,
  date,
  index,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { branches, companies, users } from "./core";
import { partners } from "./crm";
import { products, warehouses } from "./inventory";

// ============================================================================
// MODUL 5: MANAJEMEN PENJUALAN
// ============================================================================

export const salespersons = pgTable(
  "salespersons",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id").references(() => branches.id, { onDelete: "set null" }),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    commissionRatePct: numeric("commission_rate_pct", { precision: 7, scale: 4 }).notNull().default("2.0000"),
    monthlyTarget: numeric("monthly_target", { precision: 18, scale: 2 }).notNull().default("0.00"),
    isActive: boolean("is_active").notNull().default(true),
  },
  (table) => [index("salespersons_company_idx").on(table.companyId)],
);

export const quotations = pgTable(
  "quotations",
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
    salespersonId: uuid("salesperson_id").references(() => salespersons.id, { onDelete: "set null" }),
    quoteNo: text("quote_no").notNull(),
    quoteDate: date("quote_date").notNull(),
    validUntil: date("valid_until").notNull(),
    subtotal: numeric("subtotal", { precision: 18, scale: 2 }).notNull().default("0.00"),
    discountAmount: numeric("discount_amount", { precision: 18, scale: 2 }).notNull().default("0.00"),
    taxAmount: numeric("tax_amount", { precision: 18, scale: 2 }).notNull().default("0.00"),
    totalAmount: numeric("total_amount", { precision: 18, scale: 2 }).notNull().default("0.00"),
    status: text("status").notNull().default("DRAFT"), // DRAFT | SENT | ACCEPTED | REJECTED | EXPIRED | CONVERTED
    notes: text("notes"),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("quotations_no_uidx").on(table.companyId, table.quoteNo)],
);

export const salesOrders = pgTable(
  "sales_orders",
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
    quotationId: uuid("quotation_id").references(() => quotations.id, { onDelete: "set null" }),
    salespersonId: uuid("salesperson_id").references(() => salespersons.id, { onDelete: "set null" }),
    orderNo: text("order_no").notNull(),
    orderDate: date("order_date").notNull(),
    expectedDeliveryDate: date("expected_delivery_date"),
    subtotal: numeric("subtotal", { precision: 18, scale: 2 }).notNull().default("0.00"),
    discountAmount: numeric("discount_amount", { precision: 18, scale: 2 }).notNull().default("0.00"),
    taxAmount: numeric("tax_amount", { precision: 18, scale: 2 }).notNull().default("0.00"),
    totalAmount: numeric("total_amount", { precision: 18, scale: 2 }).notNull().default("0.00"),
    status: text("status").notNull().default("DRAFT"), // DRAFT | PENDING_APPROVAL | APPROVED | PARTIAL_DELIVERED | DELIVERED | CANCELLED
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("sales_orders_no_uidx").on(table.companyId, table.orderNo)],
);

export const salesOrderItems = pgTable(
  "sales_order_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    salesOrderId: uuid("sales_order_id")
      .notNull()
      .references(() => salesOrders.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "restrict" }),
    description: text("description").notNull(),
    qty: numeric("qty", { precision: 18, scale: 4 }).notNull(),
    unitPrice: numeric("unit_price", { precision: 18, scale: 4 }).notNull(),
    discountPct: numeric("discount_pct", { precision: 7, scale: 4 }).notNull().default("0.0000"),
    lineTotal: numeric("line_total", { precision: 18, scale: 2 }).notNull(),
  },
  (table) => [index("sales_order_items_so_idx").on(table.salesOrderId)],
);

export const deliveryOrders = pgTable(
  "delivery_orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "restrict" }),
    salesOrderId: uuid("sales_order_id")
      .notNull()
      .references(() => salesOrders.id, { onDelete: "restrict" }),
    warehouseId: uuid("warehouse_id")
      .notNull()
      .references(() => warehouses.id, { onDelete: "restrict" }),
    deliveryNo: text("delivery_no").notNull(),
    deliveryDate: date("delivery_date").notNull(),
    status: text("status").notNull().default("DRAFT"), // DRAFT | SHIPPED | DELIVERED | VOID
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("delivery_orders_no_uidx").on(table.companyId, table.deliveryNo)],
);

export const salesInvoices = pgTable(
  "sales_invoices",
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
    salesOrderId: uuid("sales_order_id").references(() => salesOrders.id, { onDelete: "set null" }),
    salespersonId: uuid("salesperson_id").references(() => salespersons.id, { onDelete: "set null" }),
    invoiceNo: text("invoice_no").notNull(),
    fakturPajakNo: text("faktur_pajak_no"),
    invoiceDate: date("invoice_date").notNull(),
    dueDate: date("due_date").notNull(),
    subtotal: numeric("subtotal", { precision: 18, scale: 2 }).notNull().default("0.00"),
    discountAmount: numeric("discount_amount", { precision: 18, scale: 2 }).notNull().default("0.00"),
    taxAmount: numeric("tax_amount", { precision: 18, scale: 2 }).notNull().default("0.00"),
    totalAmount: numeric("total_amount", { precision: 18, scale: 2 }).notNull().default("0.00"),
    paidAmount: numeric("paid_amount", { precision: 18, scale: 2 }).notNull().default("0.00"),
    status: text("status").notNull().default("DRAFT"), // DRAFT | PENDING_APPROVAL | UNPAID | PARTIAL_PAID | PAID | OVERDUE | VOID
    journalEntryId: uuid("journal_entry_id"),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("sales_invoices_no_uidx").on(table.companyId, table.invoiceNo),
    index("sales_invoices_branch_status_due_idx").on(table.companyId, table.branchId, table.status, table.dueDate),
  ],
);

export const recurringInvoices = pgTable(
  "recurring_invoices",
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
    frequency: text("frequency").notNull(), // MONTHLY | QUARTERLY | YEARLY
    nextRunDate: date("next_run_date").notNull(),
    templatePayloadJson: jsonb("template_payload_json").$type<Record<string, unknown>>().notNull(),
    isActive: boolean("is_active").notNull().default(true),
  },
  (table) => [index("recurring_invoices_next_run_idx").on(table.companyId, table.nextRunDate)],
);

export const salesReturns = pgTable(
  "sales_returns",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "restrict" }),
    salesInvoiceId: uuid("sales_invoice_id")
      .notNull()
      .references(() => salesInvoices.id, { onDelete: "restrict" }),
    returnNo: text("return_no").notNull(),
    returnDate: date("return_date").notNull(),
    totalRefund: numeric("total_refund", { precision: 18, scale: 2 }).notNull().default("0.00"),
    reason: text("reason"),
    status: text("status").notNull().default("DRAFT"), // DRAFT | POSTED | VOID
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("sales_returns_no_uidx").on(table.companyId, table.returnNo)],
);

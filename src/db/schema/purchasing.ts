import {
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
import { branches, companies, users } from "./core";
import { partners } from "./crm";
import { products, warehouses } from "./inventory";

// ============================================================================
// MODUL 6: MANAJEMEN PEMBELIAN
// ============================================================================

export const purchaseRequisitions = pgTable(
  "purchase_requisitions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "restrict" }),
    prNo: text("pr_no").notNull(),
    requestDate: date("request_date").notNull(),
    neededByDate: date("needed_by_date"),
    estimatedTotal: numeric("estimated_total", { precision: 18, scale: 2 }).notNull().default("0.00"),
    status: text("status").notNull().default("DRAFT"), // DRAFT | PENDING_APPROVAL | APPROVED | REJECTED | CONVERTED
    notes: text("notes"),
    requestedBy: text("requested_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("purchase_requisitions_no_uidx").on(table.companyId, table.prNo)],
);

export const rfqs = pgTable(
  "rfqs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "restrict" }),
    prId: uuid("pr_id").references(() => purchaseRequisitions.id, { onDelete: "set null" }),
    rfqNo: text("rfq_no").notNull(),
    deadlineDate: date("deadline_date").notNull(),
    status: text("status").notNull().default("OPEN"), // OPEN | EVALUATING | AWARDED | CLOSED
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("rfqs_no_uidx").on(table.companyId, table.rfqNo)],
);

export const rfqQuotes = pgTable(
  "rfq_quotes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    rfqId: uuid("rfq_id")
      .notNull()
      .references(() => rfqs.id, { onDelete: "cascade" }),
    supplierId: uuid("supplier_id")
      .notNull()
      .references(() => partners.id, { onDelete: "restrict" }),
    quotedTotal: numeric("quoted_total", { precision: 18, scale: 2 }).notNull(),
    leadTimeDays: integer("lead_time_days").notNull().default(7),
    paymentTermDays: integer("payment_term_days").notNull().default(30),
    isWinner: text("is_winner").notNull().default("NO"), // YES | NO
    notes: text("notes"),
  },
  (table) => [index("rfq_quotes_rfq_idx").on(table.rfqId)],
);

export const purchaseOrders = pgTable(
  "purchase_orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "restrict" }),
    supplierId: uuid("supplier_id")
      .notNull()
      .references(() => partners.id, { onDelete: "restrict" }),
    prId: uuid("pr_id").references(() => purchaseRequisitions.id, { onDelete: "set null" }),
    poNo: text("po_no").notNull(),
    poDate: date("po_date").notNull(),
    expectedDate: date("expected_date"),
    subtotal: numeric("subtotal", { precision: 18, scale: 2 }).notNull().default("0.00"),
    discountAmount: numeric("discount_amount", { precision: 18, scale: 2 }).notNull().default("0.00"),
    taxAmount: numeric("tax_amount", { precision: 18, scale: 2 }).notNull().default("0.00"),
    totalAmount: numeric("total_amount", { precision: 18, scale: 2 }).notNull().default("0.00"),
    status: text("status").notNull().default("DRAFT"), // DRAFT | PENDING_APPROVAL | APPROVED | PARTIAL_RECEIVED | RECEIVED | CANCELLED
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("purchase_orders_no_uidx").on(table.companyId, table.poNo)],
);

export const purchaseOrderItems = pgTable(
  "purchase_order_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    purchaseOrderId: uuid("purchase_order_id")
      .notNull()
      .references(() => purchaseOrders.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "restrict" }),
    description: text("description").notNull(),
    qty: numeric("qty", { precision: 18, scale: 4 }).notNull(),
    unitCost: numeric("unit_cost", { precision: 18, scale: 4 }).notNull(),
    discountPct: numeric("discount_pct", { precision: 7, scale: 4 }).notNull().default("0.0000"),
    lineTotal: numeric("line_total", { precision: 18, scale: 2 }).notNull(),
  },
  (table) => [index("purchase_order_items_po_idx").on(table.purchaseOrderId)],
);

export const goodsReceipts = pgTable(
  "goods_receipts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "restrict" }),
    purchaseOrderId: uuid("purchase_order_id")
      .notNull()
      .references(() => purchaseOrders.id, { onDelete: "restrict" }),
    warehouseId: uuid("warehouse_id")
      .notNull()
      .references(() => warehouses.id, { onDelete: "restrict" }),
    grNo: text("gr_no").notNull(),
    receiptDate: date("receipt_date").notNull(),
    status: text("status").notNull().default("DRAFT"), // DRAFT | POSTED | VOID
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("goods_receipts_no_uidx").on(table.companyId, table.grNo)],
);

export const purchaseInvoices = pgTable(
  "purchase_invoices",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "restrict" }),
    supplierId: uuid("supplier_id")
      .notNull()
      .references(() => partners.id, { onDelete: "restrict" }),
    purchaseOrderId: uuid("purchase_order_id").references(() => purchaseOrders.id, { onDelete: "set null" }),
    invoiceNo: text("invoice_no").notNull(),
    supplierInvoiceRef: text("supplier_invoice_ref"),
    fakturPajakNo: text("faktur_pajak_no"),
    invoiceDate: date("invoice_date").notNull(),
    dueDate: date("due_date").notNull(),
    subtotal: numeric("subtotal", { precision: 18, scale: 2 }).notNull().default("0.00"),
    discountAmount: numeric("discount_amount", { precision: 18, scale: 2 }).notNull().default("0.00"),
    ppnInputAmount: numeric("ppn_input_amount", { precision: 18, scale: 2 }).notNull().default("0.00"),
    pphWithholdingAmount: numeric("pph_withholding_amount", { precision: 18, scale: 2 }).notNull().default("0.00"),
    totalAmount: numeric("total_amount", { precision: 18, scale: 2 }).notNull().default("0.00"),
    paidAmount: numeric("paid_amount", { precision: 18, scale: 2 }).notNull().default("0.00"),
    status: text("status").notNull().default("DRAFT"), // DRAFT | UNPAID | PARTIAL_PAID | PAID | OVERDUE | VOID
    journalEntryId: uuid("journal_entry_id"),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("purchase_invoices_no_uidx").on(table.companyId, table.invoiceNo),
    index("purchase_invoices_branch_status_due_idx").on(table.companyId, table.branchId, table.status, table.dueDate),
  ],
);

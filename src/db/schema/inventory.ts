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

// ============================================================================
// MODUL 7: MANAJEMEN PERSEDIAAN & GUDANG
// ============================================================================

export const productCategories = pgTable(
  "product_categories",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id"),
    name: text("name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("product_categories_company_idx").on(table.companyId)],
);

export const unitsOfMeasure = pgTable(
  "units_of_measure",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    code: text("code").notNull(), // PCS, BOX, CTN, KG
    name: text("name").notNull(),
  },
  (table) => [uniqueIndex("uom_company_code_uidx").on(table.companyId, table.code)],
);

export const products = pgTable(
  "products",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id").references(() => productCategories.id, { onDelete: "set null" }),
    sku: text("sku").notNull(),
    barcode: text("barcode"),
    name: text("name").notNull(),
    type: text("type").notNull().default("GOODS"), // GOODS | SERVICE
    baseUomId: uuid("base_uom_id").references(() => unitsOfMeasure.id, { onDelete: "restrict" }),
    sellPrice: numeric("sell_price", { precision: 18, scale: 2 }).notNull().default("0.00"),
    purchasePrice: numeric("purchase_price", { precision: 18, scale: 2 }).notNull().default("0.00"),
    minStock: numeric("min_stock", { precision: 18, scale: 4 }).notNull().default("0.0000"),
    maxStock: numeric("max_stock", { precision: 18, scale: 4 }).notNull().default("0.0000"),
    trackBatch: boolean("track_batch").notNull().default(false),
    trackSerial: boolean("track_serial").notNull().default(false),
    trackExpiry: boolean("track_expiry").notNull().default(false),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("products_company_sku_uidx").on(table.companyId, table.sku),
    index("products_company_idx").on(table.companyId),
  ],
);

export const productVariants = pgTable(
  "product_variants",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    sku: text("sku").notNull(),
    barcode: text("barcode"),
    attributesJson: jsonb("attributes_json").$type<Record<string, string>>().default({}),
    sellPrice: numeric("sell_price", { precision: 18, scale: 2 }).notNull().default("0.00"),
    isActive: boolean("is_active").notNull().default(true),
  },
  (table) => [index("product_variants_product_idx").on(table.productId)],
);

export const productUomConversions = pgTable(
  "product_uom_conversions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    fromUomId: uuid("from_uom_id")
      .notNull()
      .references(() => unitsOfMeasure.id, { onDelete: "restrict" }),
    toUomId: uuid("to_uom_id")
      .notNull()
      .references(() => unitsOfMeasure.id, { onDelete: "restrict" }),
    conversionFactor: numeric("conversion_factor", { precision: 18, scale: 4 }).notNull(),
  },
  (table) => [index("product_uom_conversions_product_idx").on(table.productId)],
);

export const warehouses = pgTable(
  "warehouses",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "restrict" }),
    code: text("code").notNull(),
    name: text("name").notNull(),
    address: text("address"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("warehouses_company_code_uidx").on(table.companyId, table.code),
    index("warehouses_branch_idx").on(table.branchId),
  ],
);

export const stockBalances = pgTable(
  "stock_balances",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    warehouseId: uuid("warehouse_id")
      .notNull()
      .references(() => warehouses.id, { onDelete: "restrict" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "restrict" }),
    variantId: uuid("variant_id").references(() => productVariants.id, { onDelete: "restrict" }),
    batchNo: text("batch_no"),
    serialNo: text("serial_no"),
    expiryDate: date("expiry_date"),
    qtyAvailable: numeric("qty_available", { precision: 18, scale: 4 }).notNull().default("0.0000"),
    qtyReserved: numeric("qty_reserved", { precision: 18, scale: 4 }).notNull().default("0.0000"),
    qtyDamaged: numeric("qty_damaged", { precision: 18, scale: 4 }).notNull().default("0.0000"),
    qtyQuarantined: numeric("qty_quarantined", { precision: 18, scale: 4 }).notNull().default("0.0000"),
    avgUnitCost: numeric("avg_unit_cost", { precision: 18, scale: 4 }).notNull().default("0.0000"),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("stock_balances_lookup_idx").on(
      table.companyId,
      table.warehouseId,
      table.productId,
      table.variantId,
      table.batchNo,
    ),
  ],
);

/** Immutable Append-Only Stock Card / Ledger */
export const stockMovements = pgTable(
  "stock_movements",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "restrict" }),
    warehouseId: uuid("warehouse_id")
      .notNull()
      .references(() => warehouses.id, { onDelete: "restrict" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "restrict" }),
    variantId: uuid("variant_id").references(() => productVariants.id, { onDelete: "restrict" }),
    batchNo: text("batch_no"),
    serialNo: text("serial_no"),
    movementType: text("movement_type").notNull(), // IN | OUT | ADJUSTMENT | TRANSFER_OUT | TRANSFER_IN | OPNAME
    statusBucket: text("status_bucket").notNull().default("AVAILABLE"), // AVAILABLE | RESERVED | DAMAGED | QUARANTINED
    qtyDelta: numeric("qty_delta", { precision: 18, scale: 4 }).notNull(),
    unitCost: numeric("unit_cost", { precision: 18, scale: 4 }).notNull(),
    totalCost: numeric("total_cost", { precision: 18, scale: 2 }).notNull(),
    avgCostAfter: numeric("avg_cost_after", { precision: 18, scale: 4 }).notNull(),
    refType: text("ref_type"),
    refId: text("ref_id"),
    notes: text("notes"),
    movedAt: timestamp("moved_at", { withTimezone: true }).notNull().defaultNow(),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
  },
  (table) => [
    index("stock_movements_card_idx").on(table.companyId, table.warehouseId, table.productId, table.movedAt),
  ],
);

export const stockTransfers = pgTable(
  "stock_transfers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    transferNo: text("transfer_no").notNull(),
    fromWarehouseId: uuid("from_warehouse_id")
      .notNull()
      .references(() => warehouses.id, { onDelete: "restrict" }),
    toWarehouseId: uuid("to_warehouse_id")
      .notNull()
      .references(() => warehouses.id, { onDelete: "restrict" }),
    status: text("status").notNull().default("DRAFT"), // DRAFT | IN_TRANSIT | RECEIVED | CANCELLED
    notes: text("notes"),
    transferredAt: timestamp("transferred_at", { withTimezone: true }).notNull().defaultNow(),
    receivedAt: timestamp("received_at", { withTimezone: true }),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
  },
  (table) => [uniqueIndex("stock_transfers_no_uidx").on(table.companyId, table.transferNo)],
);

export const stockOpnames = pgTable(
  "stock_opnames",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "restrict" }),
    warehouseId: uuid("warehouse_id")
      .notNull()
      .references(() => warehouses.id, { onDelete: "restrict" }),
    opnameNo: text("opname_no").notNull(),
    opnameDate: date("opname_date").notNull(),
    status: text("status").notNull().default("DRAFT"), // DRAFT | POSTED | CANCELLED
    notes: text("notes"),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("stock_opnames_no_uidx").on(table.companyId, table.opnameNo)],
);

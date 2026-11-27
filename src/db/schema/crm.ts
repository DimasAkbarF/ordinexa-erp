import {
  boolean,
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

// ============================================================================
// MODUL 4: CRM & MANAJEMEN RELASI
// ============================================================================

export const partnerCategories = pgTable(
  "partner_categories",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    type: text("type").notNull(), // CUSTOMER | SUPPLIER
    name: text("name").notNull(),
    description: text("description"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("partner_categories_company_idx").on(table.companyId)],
);

export const partners = pgTable(
  "partners",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id").references(() => branches.id, { onDelete: "set null" }),
    categoryId: uuid("category_id").references(() => partnerCategories.id, { onDelete: "set null" }),
    code: text("code").notNull(),
    type: text("type").notNull(), // CUSTOMER | LEAD | SUPPLIER | BOTH
    name: text("name").notNull(),
    npwp: text("npwp"),
    email: text("email"),
    phone: text("phone"),
    billingAddress: text("billing_address"),
    shippingAddress: text("shipping_address"),
    creditLimit: numeric("credit_limit", { precision: 18, scale: 2 }).notNull().default("0.00"),
    paymentTermDays: integer("payment_term_days").notNull().default(30),
    leadStatus: text("lead_status"), // NEW | CONTACTED | QUALIFIED | PROPOSAL | WON | LOST
    isBlocked: boolean("is_blocked").notNull().default(false),
    blockedReason: text("blocked_reason"),
    ratingScore: numeric("rating_score", { precision: 4, scale: 2 }).notNull().default("0.00"),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("partners_company_code_uidx").on(table.companyId, table.code),
    index("partners_company_type_idx").on(table.companyId, table.type),
  ],
);

export const partnerContacts = pgTable(
  "partner_contacts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    partnerId: uuid("partner_id")
      .notNull()
      .references(() => partners.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    position: text("position"),
    email: text("email"),
    phone: text("phone"),
    isPrimary: boolean("is_primary").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("partner_contacts_partner_idx").on(table.partnerId)],
);

export const crmActivities = pgTable(
  "crm_activities",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    partnerId: uuid("partner_id")
      .notNull()
      .references(() => partners.id, { onDelete: "cascade" }),
    assignedTo: text("assigned_to").references(() => users.id, { onDelete: "set null" }),
    activityType: text("activity_type").notNull(), // NOTE | CALL | EMAIL | MEETING | FOLLOW_UP
    subject: text("subject").notNull(),
    notes: text("notes"),
    dueAt: timestamp("due_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    reminderSent: boolean("reminder_sent").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("crm_activities_partner_due_idx").on(table.partnerId, table.dueAt)],
);

export const partnerEvaluations = pgTable(
  "partner_evaluations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    partnerId: uuid("partner_id")
      .notNull()
      .references(() => partners.id, { onDelete: "cascade" }),
    period: text("period").notNull(), // e.g. "2026-Q4"
    qualityScore: numeric("quality_score", { precision: 4, scale: 2 }).notNull(),
    deliveryScore: numeric("delivery_score", { precision: 4, scale: 2 }).notNull(),
    priceScore: numeric("price_score", { precision: 4, scale: 2 }).notNull(),
    overallScore: numeric("overall_score", { precision: 4, scale: 2 }).notNull(),
    notes: text("notes"),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("partner_evaluations_partner_idx").on(table.partnerId)],
);

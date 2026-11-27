import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { branches, companies, users } from "./core";

// ============================================================================
// MODUL 17–21: NOTIFIKASI, ADMIN SISTEM, LISENSI ED25519, INTEGRASI & API
// ============================================================================

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    channel: text("channel").notNull().default("IN_APP"), // IN_APP | EMAIL | WHATSAPP
    category: text("category").notNull(), // LOW_STOCK | INVOICE_DUE | APPROVAL | CONTRACT_EXPIRY | SYSTEM
    title: text("title").notNull(),
    message: text("message").notNull(),
    isRead: boolean("is_read").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("notifications_user_read_idx").on(table.userId, table.isRead, table.createdAt)],
);

export const systemSettings = pgTable(
  "system_settings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    valueJson: jsonb("value_json").$type<Record<string, unknown>>().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("system_settings_company_key_uidx").on(table.companyId, table.key)],
);

export const backupJobs = pgTable(
  "backup_jobs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    mode: text("mode").notNull().default("SCHEDULED"), // MANUAL | SCHEDULED
    storageKey: text("storage_key"),
    sizeBytes: integer("size_bytes").notNull().default(0),
    status: text("status").notNull().default("COMPLETED"), // RUNNING | COMPLETED | FAILED
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("backup_jobs_company_idx").on(table.companyId, table.createdAt)],
);

export const licenseActivations = pgTable(
  "license_activations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    installationId: text("installation_id").notNull(),
    licenseId: text("license_id").notNull(),
    edition: text("edition").notNull(), // STARTER | GROWTH | ENTERPRISE
    maxUsers: integer("max_users").notNull(),
    mode: text("mode").notNull(), // ONLINE | OFFLINE
    payloadJson: jsonb("payload_json").$type<Record<string, unknown>>().notNull(),
    signatureEd25519: text("signature_ed25519").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    supportUntil: timestamp("support_until", { withTimezone: true }).notNull(),
    isActive: boolean("is_active").notNull().default(true),
    activatedAt: timestamp("activated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("license_activations_company_idx").on(table.companyId, table.isActive)],
);

export const apiKeys = pgTable(
  "api_keys",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id").references(() => branches.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    keyPrefix: text("key_prefix").notNull(), // e.g. nxr_live_8f3a
    keyHashSha256: text("key_hash_sha256").notNull().unique(),
    scopes: jsonb("scopes").$type<string[]>().notNull().default([]),
    rateLimitPerMin: integer("rate_limit_per_min").notNull().default(120),
    isActive: boolean("is_active").notNull().default(true),
    lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("api_keys_company_idx").on(table.companyId)],
);

export const webhooks = pgTable(
  "webhooks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    targetUrl: text("target_url").notNull(),
    secretEnc: text("secret_enc").notNull(),
    events: jsonb("events").$type<string[]>().notNull().default([]),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("webhooks_company_idx").on(table.companyId)],
);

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
import { fixedAssets } from "./accounting";
import { branches, companies, users } from "./core";

// ============================================================================
// MODUL 11: PROYEK, MODUL 12: DOKUMEN, MODUL 13: ASET OPERASIONAL
// ============================================================================

export const projects = pgTable(
  "projects",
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
    managerId: text("manager_id").references(() => users.id, { onDelete: "set null" }),
    startDate: date("start_date").notNull(),
    targetEndDate: date("target_end_date").notNull(),
    budgetAmount: numeric("budget_amount", { precision: 18, scale: 2 }).notNull().default("0.00"),
    actualCost: numeric("actual_cost", { precision: 18, scale: 2 }).notNull().default("0.00"),
    progressPct: integer("progress_pct").notNull().default(0),
    status: text("status").notNull().default("ACTIVE"), // DRAFT | ACTIVE | COMPLETED | ON_HOLD
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("projects_company_code_uidx").on(table.companyId, table.code)],
);

export const projectTasks = pgTable(
  "project_tasks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    parentTaskId: uuid("parent_task_id"),
    title: text("title").notNull(),
    priority: text("priority").notNull().default("MEDIUM"), // LOW | MEDIUM | HIGH | URGENT
    assigneeId: text("assignee_id").references(() => users.id, { onDelete: "set null" }),
    dueDate: date("due_date"),
    status: text("status").notNull().default("TODO"), // TODO | IN_PROGRESS | REVIEW | DONE
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("project_tasks_project_idx").on(table.projectId)],
);

export const documents = pgTable(
  "documents",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id").references(() => branches.id, { onDelete: "set null" }),
    docNumber: text("doc_number").notNull(),
    title: text("title").notNull(),
    category: text("category").notNull(), // CONTRACT | LEGAL | SOP | TAX | HR
    currentVersion: integer("current_version").notNull().default(1),
    storageKey: text("storage_key").notNull(),
    mimeType: text("mime_type").notNull(),
    fileSizeBytes: integer("file_size_bytes").notNull().default(0),
    expiresAt: date("expires_at"),
    isArchived: boolean("is_archived").notNull().default(false),
    status: text("status").notNull().default("APPROVED"), // DRAFT | PENDING_APPROVAL | APPROVED | EXPIRED
    uploadedBy: text("uploaded_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("documents_company_cat_idx").on(table.companyId, table.category)],
);

export const operationalAssets = pgTable(
  "operational_assets",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "restrict" }),
    fixedAssetId: uuid("fixed_asset_id").references(() => fixedAssets.id, { onDelete: "set null" }),
    assetTag: text("asset_tag").notNull(),
    name: text("name").notNull(),
    category: text("category").notNull(),
    location: text("location").notNull(),
    custodianName: text("custodian_name"),
    condition: text("condition").notNull().default("GOOD"), // GOOD | NEEDS_SERVICE | BROKEN | RETIRED
    nextMaintenanceDate: date("next_maintenance_date"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("operational_assets_tag_uidx").on(table.companyId, table.assetTag)],
);

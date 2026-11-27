import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { journalEntries } from "./accounting";
import { branches, companies, users } from "./core";

// ============================================================================
// MODUL 10: HUMAN RESOURCE MANAGEMENT (HRM & PAYROLL)
// ============================================================================

export const departments = pgTable(
  "departments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id"),
    code: text("code").notNull(),
    name: text("name").notNull(),
  },
  (table) => [uniqueIndex("departments_company_code_uidx").on(table.companyId, table.code)],
);

export const employees = pgTable(
  "employees",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "restrict" }),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    departmentId: uuid("department_id").references(() => departments.id, { onDelete: "set null" }),
    employeeNo: text("employee_no").notNull(),
    fullName: text("full_name").notNull(),
    nik: text("nik"),
    npwp: text("npwp"),
    ptkpStatus: text("ptkp_status").notNull().default("TK/0"), // TK/0..TK/3, K/0..K/3
    bpjsKesNo: text("bpjs_kes_no"),
    bpjsTkNo: text("bpjs_tk_no"),
    jobTitle: text("job_title").notNull(),
    employmentStatus: text("employment_status").notNull().default("PKWTT"), // PKWTT | PKWT | INTERN
    joinDate: date("join_date").notNull(),
    baseSalary: numeric("base_salary", { precision: 18, scale: 2 }).notNull().default("0.00"),
    bankName: text("bank_name"),
    bankAccountNo: text("bank_account_no"),
    emergencyContactJson: jsonb("emergency_contact_json").$type<{ name?: string; phone?: string; relation?: string }>(),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("employees_company_no_uidx").on(table.companyId, table.employeeNo)],
);

export const attendances = pgTable(
  "attendances",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    employeeId: uuid("employee_id")
      .notNull()
      .references(() => employees.id, { onDelete: "cascade" }),
    attendanceDate: date("attendance_date").notNull(),
    clockIn: timestamp("clock_in", { withTimezone: true }),
    clockOut: timestamp("clock_out", { withTimezone: true }),
    method: text("method").notNull().default("QR"), // QR | GPS | MANUAL
    latitude: numeric("latitude", { precision: 10, scale: 7 }),
    longitude: numeric("longitude", { precision: 10, scale: 7 }),
    lateMinutes: integer("late_minutes").notNull().default(0),
    overtimeMinutes: integer("overtime_minutes").notNull().default(0),
    status: text("status").notNull().default("PRESENT"), // PRESENT | LATE | LEAVE | SICK | ABSENT
  },
  (table) => [uniqueIndex("attendances_emp_date_uidx").on(table.employeeId, table.attendanceDate)],
);

export const leaveRequests = pgTable(
  "leave_requests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    employeeId: uuid("employee_id")
      .notNull()
      .references(() => employees.id, { onDelete: "cascade" }),
    leaveType: text("leave_type").notNull(), // ANNUAL | SICK | PERMISSION
    startDate: date("start_date").notNull(),
    endDate: date("end_date").notNull(),
    totalDays: integer("total_days").notNull(),
    reason: text("reason"),
    status: text("status").notNull().default("PENDING_APPROVAL"), // PENDING_APPROVAL | APPROVED | REJECTED
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("leave_requests_emp_idx").on(table.employeeId, table.status)],
);

export const payrollRuns = pgTable(
  "payroll_runs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "restrict" }),
    periodYear: integer("period_year").notNull(),
    periodMonth: integer("period_month").notNull(),
    totalGross: numeric("total_gross", { precision: 18, scale: 2 }).notNull().default("0.00"),
    totalBpjsCompany: numeric("total_bpjs_company", { precision: 18, scale: 2 }).notNull().default("0.00"),
    totalPph21: numeric("total_pph21", { precision: 18, scale: 2 }).notNull().default("0.00"),
    totalNet: numeric("total_net", { precision: 18, scale: 2 }).notNull().default("0.00"),
    status: text("status").notNull().default("DRAFT"), // DRAFT | APPROVED | POSTED | PAID
    journalEntryId: uuid("journal_entry_id").references(() => journalEntries.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("payroll_runs_branch_ym_uidx").on(table.companyId, table.branchId, table.periodYear, table.periodMonth),
  ],
);

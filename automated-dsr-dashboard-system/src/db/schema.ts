import {
  boolean,
  date,
  index,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

export const employees = pgTable(
  "employees",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 120 }).notNull(),
    slug: varchar("slug", { length: 120 }).notNull(),
    department: varchar("department", { length: 40 }).notNull(),
    designation: varchar("designation", { length: 120 }).notNull().default(""),
    role: varchar("role", { length: 20 }).notNull().default("employee"),
    pin: varchar("pin", { length: 10 }).notNull().default("1234"),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("employees_slug_idx").on(table.slug)],
);

export const dsrEntries = pgTable(
  "dsr_entries",
  {
    id: serial("id").primaryKey(),
    employeeId: serial("employee_id").notNull(),
    employeeName: varchar("employee_name", { length: 120 }).notNull(),
    department: varchar("department", { length: 40 }).notNull(),
    entryDate: date("entry_date").notNull(),
    answers: jsonb("answers").$type<Record<string, string>>().notNull(),
    status: varchar("status", { length: 20 }).notNull().default("On time"),
    remarks: text("remarks").notNull().default(""),
    sheetSynced: boolean("sheet_synced").notNull().default(false),
    sheetSyncedAt: timestamp("sheet_synced_at", { withTimezone: true }),
    sheetError: text("sheet_error"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("dsr_entry_unique_idx").on(table.employeeId, table.entryDate),
    index("dsr_entry_dept_idx").on(table.department),
    index("dsr_entry_date_idx").on(table.entryDate),
  ],
);

export const appSettings = pgTable("app_settings", {
  key: varchar("key", { length: 64 }).primaryKey(),
  value: text("value").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Employee = typeof employees.$inferSelect;
export type DsrEntry = typeof dsrEntries.$inferSelect;

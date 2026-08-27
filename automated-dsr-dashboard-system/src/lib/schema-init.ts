import { sql } from "drizzle-orm";
import { db } from "@/db";

/**
 * Creates the tables on first run so a fresh deployment works without anyone
 * having to run `drizzle-kit push` manually.
 */
export async function ensureSchema(): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS employees (
      id serial PRIMARY KEY,
      name varchar(120) NOT NULL,
      slug varchar(120) NOT NULL,
      department varchar(40) NOT NULL,
      designation varchar(120) NOT NULL DEFAULT '',
      role varchar(20) NOT NULL DEFAULT 'employee',
      pin varchar(10) NOT NULL DEFAULT '1234',
      active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `);
  await db.execute(sql`CREATE UNIQUE INDEX IF NOT EXISTS employees_slug_idx ON employees (slug)`);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS dsr_entries (
      id serial PRIMARY KEY,
      employee_id integer NOT NULL,
      employee_name varchar(120) NOT NULL,
      department varchar(40) NOT NULL,
      entry_date date NOT NULL,
      answers jsonb NOT NULL,
      status varchar(20) NOT NULL DEFAULT 'On time',
      remarks text NOT NULL DEFAULT '',
      sheet_synced boolean NOT NULL DEFAULT false,
      sheet_synced_at timestamptz,
      sheet_error text,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `);
  await db.execute(
    sql`CREATE UNIQUE INDEX IF NOT EXISTS dsr_entry_unique_idx ON dsr_entries (employee_id, entry_date)`,
  );
  await db.execute(
    sql`CREATE INDEX IF NOT EXISTS dsr_entry_dept_idx ON dsr_entries (department)`,
  );
  await db.execute(sql`CREATE INDEX IF NOT EXISTS dsr_entry_date_idx ON dsr_entries (entry_date)`);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS app_settings (
      key varchar(64) PRIMARY KEY,
      value text NOT NULL DEFAULT '',
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `);
}

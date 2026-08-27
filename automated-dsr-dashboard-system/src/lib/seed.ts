import { sql } from "drizzle-orm";
import { db } from "@/db";
import { employees } from "@/db/schema";
import { EMPLOYEE_SEED } from "@/lib/employees";
import { ensureSchema } from "@/lib/schema-init";

let seeded: Promise<void> | null = null;

async function runSeed() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured.");
  }

  // Fresh deployments get their tables created automatically.
  await ensureSchema();

  for (const emp of EMPLOYEE_SEED) {
    await db
      .insert(employees)
      .values({
        name: emp.name,
        slug: emp.slug,
        department: emp.department,
        designation: emp.designation,
        role: emp.role,
        pin: emp.pin,
      })
      .onConflictDoUpdate({
        target: employees.slug,
        set: {
          name: sql`excluded.name`,
          department: sql`excluded.department`,
          designation: sql`excluded.designation`,
          role: sql`excluded.role`,
        },
      });
  }
}

export function ensureSeed(): Promise<void> {
  if (!seeded) {
    seeded = runSeed().catch((error) => {
      seeded = null;
      throw error;
    });
  }
  return seeded;
}

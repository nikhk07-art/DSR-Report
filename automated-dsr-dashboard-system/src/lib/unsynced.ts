import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { dsrEntries } from "@/db/schema";

/** Number of DSRs saved in the database but not yet written to the sheet. */
export async function countUnsynced(): Promise<number> {
  try {
    const [row] = await db
      .select({ value: count() })
      .from(dsrEntries)
      .where(eq(dsrEntries.sheetSynced, false));
    return row?.value ?? 0;
  } catch {
    return 0;
  }
}

import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { appSettings } from "@/db/schema";
import { isDbEnabled } from "@/lib/mode";

/** Used when no database is configured (Google Sheet mode). */
const memory = new Map<string, string>();

export const SHEET_URL_KEY = "google_sheets_webhook_url";
export const SHEET_SECRET_KEY = "google_sheets_secret";

/** The Apps Script Web App deployed for this workspace. */
export const DEFAULT_SHEET_WEBHOOK_URL =
  "https://script.google.com/macros/s/AKfycbyLDc8oiFzQoE2CnInEuvXxsU5sSW8pXpdg48vBb6S74AjpqDGkHKEVzh3b4Hh3bK9uMQ/exec";

export async function getSetting(key: string): Promise<string> {
  if (!isDbEnabled()) return memory.get(key) ?? "";
  try {
    const rows = await db.select().from(appSettings).where(eq(appSettings.key, key)).limit(1);
    return rows[0]?.value ?? "";
  } catch {
    return "";
  }
}

export async function setSetting(key: string, value: string): Promise<void> {
  if (!isDbEnabled()) {
    memory.set(key, value);
    return;
  }
  await db
    .insert(appSettings)
    .values({ key, value })
    .onConflictDoUpdate({
      target: appSettings.key,
      set: { value: sql`excluded.value`, updatedAt: new Date() },
    });
}

/** DB value wins, then the environment variable, then the built-in default. */
export async function getSheetWebhookUrl(): Promise<string> {
  const stored = await getSetting(SHEET_URL_KEY);
  if (stored) return stored;
  return process.env.GOOGLE_SHEETS_WEBHOOK_URL || DEFAULT_SHEET_WEBHOOK_URL;
}

export async function getSheetSecret(): Promise<string> {
  const stored = await getSetting(SHEET_SECRET_KEY);
  if (stored) return stored;
  return process.env.GOOGLE_SHEETS_SECRET ?? "";
}

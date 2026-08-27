import { eq } from "drizzle-orm";
import { db } from "@/db";
import { dsrEntries } from "@/db/schema";
import { getCurrentUser } from "@/lib/session";
import { buildSheetPayload, postToWebhook, pushEntryToSheet } from "@/lib/sheets";
import { getSheetSecret, getSheetWebhookUrl } from "@/lib/settings";
import { isDbEnabled } from "@/lib/mode";
import { todayIso } from "@/lib/dates";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Not signed in" }, { status: 401 });
  if (user.role !== "admin") return Response.json({ error: "Admin only" }, { status: 403 });

  const url = await getSheetWebhookUrl();
  if (!url) {
    return Response.json({ error: "Google Sheet webhook URL is not configured." }, { status: 400 });
  }

  const body = (await request.json().catch(() => ({}))) as { mode?: string };
  const mode = body.mode ?? "test";

  if (mode === "test") {
    const payload = buildSheetPayload({
      department: "admin",
      employeeName: "CONNECTION TEST",
      entryDate: todayIso(),
      status: "Test",
      remarks: "Delete this row — connection test from the DSR Portal.",
      answers: {},
    });
    const result = await postToWebhook(url, { secret: await getSheetSecret(), ...payload });
    return Response.json(
      result.ok
        ? { ok: true, message: "Test row written to the Admin_DSR and All_DSR_Master tabs." }
        : { ok: false, error: result.error },
      { status: result.ok ? 200 : 502 },
    );
  }

  if (!isDbEnabled()) {
    return Response.json({
      ok: true,
      message: "Google Sheet mode — every DSR is written straight to the sheet, nothing to re-sync.",
    });
  }

  // Re-sync every entry that has not reached the sheet yet.
  const pending = await db.select().from(dsrEntries).where(eq(dsrEntries.sheetSynced, false));
  let synced = 0;
  let failed = 0;
  let lastError = "";

  for (const entry of pending) {
    const result = await pushEntryToSheet({
      department: entry.department,
      employeeName: entry.employeeName,
      entryDate: entry.entryDate,
      status: entry.status,
      remarks: entry.remarks,
      answers: entry.answers ?? {},
      createdAt: entry.updatedAt,
    });
    await db
      .update(dsrEntries)
      .set({
        sheetSynced: result.ok,
        sheetSyncedAt: result.ok ? new Date() : null,
        sheetError: result.ok ? null : (result.error ?? null),
      })
      .where(eq(dsrEntries.id, entry.id));
    if (result.ok) synced++;
    else {
      failed++;
      lastError = result.error ?? "";
    }
  }

  return Response.json({
    ok: failed === 0,
    message: `${synced} entr${synced === 1 ? "y" : "ies"} pushed to Google Sheet${
      failed ? `, ${failed} failed (${lastError})` : ""
    }.`,
    synced,
    failed,
  });
}

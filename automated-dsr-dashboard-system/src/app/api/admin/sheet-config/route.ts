import { getCurrentUser } from "@/lib/session";
import { setSetting, SHEET_URL_KEY } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Not signed in" }, { status: 401 });
  if (user.role !== "admin") return Response.json({ error: "Admin only" }, { status: 403 });

  const body = (await request.json()) as { url?: string };
  const url = (body.url ?? "").trim();

  if (url && !/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(url)) {
    return Response.json(
      { error: "Enter a valid Apps Script Web App URL ending in /exec." },
      { status: 400 },
    );
  }

  await setSetting(SHEET_URL_KEY, url);
  return Response.json({ ok: true, message: url ? "Webhook URL saved." : "Webhook URL cleared." });
}

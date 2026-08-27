import { getCurrentUser } from "@/lib/session";
import {
  grantVaultAccess,
  revokeVaultAccess,
  setVaultPassword,
  verifyVaultPassword,
} from "@/lib/vault";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Not signed in" }, { status: 401 });
  if (user.role !== "admin") return Response.json({ error: "Admin only" }, { status: 403 });

  const body = (await request.json()) as {
    action?: string;
    password?: string;
    newPassword?: string;
  };
  const action = body.action ?? "unlock";

  if (action === "lock") {
    await revokeVaultAccess();
    return Response.json({ ok: true, message: "Google Sheet area locked." });
  }

  if (action === "change") {
    const current = (body.password ?? "").trim();
    const next = (body.newPassword ?? "").trim();
    if (!(await verifyVaultPassword(current))) {
      return Response.json({ error: "Current vault password is wrong." }, { status: 401 });
    }
    if (next.length < 8) {
      return Response.json(
        { error: "New password must be at least 8 characters." },
        { status: 400 },
      );
    }
    await setVaultPassword(next);
    await grantVaultAccess(user.id);
    return Response.json({ ok: true, message: "Vault password updated." });
  }

  const password = (body.password ?? "").trim();
  if (!password) return Response.json({ error: "Enter the vault password." }, { status: 400 });
  if (!(await verifyVaultPassword(password))) {
    return Response.json({ error: "Wrong vault password." }, { status: 401 });
  }
  await grantVaultAccess(user.id);
  return Response.json({ ok: true });
}

import { getEmployeeBySlug } from "@/lib/store";
import { setSessionCookie } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json()) as { slug?: string; pin?: string };
  const slug = (body.slug ?? "").trim();
  const pin = (body.pin ?? "").trim();

  if (!slug) {
    return Response.json({ error: "Please select your name to continue." }, { status: 400 });
  }

  const user = await getEmployeeBySlug(slug);
  if (!user || !user.active) {
    return Response.json({ error: "Employee not found. Please contact admin." }, { status: 404 });
  }

  // Only admin accounts need a PIN. Team members sign in with just their name.
  if (user.role === "admin") {
    if (!pin) {
      return Response.json({ error: "Admin login needs a PIN.", needsPin: true }, { status: 400 });
    }
    if (user.pin !== pin) {
      return Response.json({ error: "Wrong admin PIN. Please try again.", needsPin: true }, { status: 401 });
    }
  }

  await setSessionCookie(user.id);
  return Response.json({
    user: {
      id: user.id,
      name: user.name,
      department: user.department,
      designation: user.designation,
      role: user.role,
    },
  });
}

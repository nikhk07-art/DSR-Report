import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getEmployeeById, type StoreEmployee } from "@/lib/store";

const COOKIE_NAME = "dsr_session";
const SECRET = process.env.SESSION_SECRET ?? "dsr-portal-dev-secret-key";

function sign(value: string): string {
  return crypto.createHmac("sha256", SECRET).update(value).digest("hex").slice(0, 32);
}

export function createToken(employeeId: number): string {
  const payload = String(employeeId);
  return `${payload}.${sign(payload)}`;
}

export function parseToken(token: string | undefined): number | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  if (sign(payload) !== signature) return null;
  const id = Number(payload);
  return Number.isFinite(id) ? id : null;
}

export const SESSION_COOKIE = COOKIE_NAME;

export async function setSessionCookie(employeeId: number) {
  const store = await cookies();
  store.set(COOKIE_NAME, createToken(employeeId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getCurrentUser(): Promise<StoreEmployee | null> {
  const store = await cookies();
  const id = parseToken(store.get(COOKIE_NAME)?.value);
  if (!id) return null;
  try {
    return await getEmployeeById(id);
  } catch {
    return null;
  }
}

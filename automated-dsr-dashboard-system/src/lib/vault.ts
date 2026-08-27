import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getSetting, setSetting } from "@/lib/settings";

const COOKIE = "dsr_sheet_vault";
const SECRET = process.env.SESSION_SECRET ?? "dsr-portal-dev-secret-key";
export const VAULT_HASH_KEY = "sheet_vault_password_hash";

/** Password used until an admin sets a new one from the vault screen. */
export const DEFAULT_VAULT_PASSWORD = "Sheet@DSR2026";

export function hashPassword(password: string): string {
  return crypto.createHmac("sha256", SECRET).update(password).digest("hex");
}

export async function getVaultHash(): Promise<string> {
  const stored = await getSetting(VAULT_HASH_KEY);
  return stored || hashPassword(DEFAULT_VAULT_PASSWORD);
}

export async function isDefaultVaultPassword(): Promise<boolean> {
  const stored = await getSetting(VAULT_HASH_KEY);
  return !stored;
}

export async function setVaultPassword(password: string): Promise<void> {
  await setSetting(VAULT_HASH_KEY, hashPassword(password));
}

export async function verifyVaultPassword(password: string): Promise<boolean> {
  const expected = await getVaultHash();
  const given = hashPassword(password);
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function token(userId: number, hash: string): string {
  return crypto
    .createHmac("sha256", SECRET)
    .update(`${userId}:${hash}`)
    .digest("hex")
    .slice(0, 40);
}

/** Unlock lasts 2 hours and is bound to the signed-in admin + current password. */
export async function grantVaultAccess(userId: number) {
  const store = await cookies();
  store.set(COOKIE, token(userId, await getVaultHash()), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 120,
  });
}

export async function revokeVaultAccess() {
  const store = await cookies();
  store.delete(COOKIE);
}

export async function hasVaultAccess(userId: number): Promise<boolean> {
  const store = await cookies();
  const value = store.get(COOKIE)?.value;
  if (!value) return false;
  return value === token(userId, await getVaultHash());
}

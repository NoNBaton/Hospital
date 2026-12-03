import crypto from "crypto";
import { cookies } from "next/headers";
import { db, loadDb, type User } from "./db";

const COOKIE = "nf_session";
const DAYS = 30;
const secret = () => process.env.AUTH_SECRET || process.env.TELEGRAM_TOKEN_SECRET || "dev-only-secret";
const sign = (v: string) => crypto.createHmac("sha256", secret()).update(v).digest("base64url");

export const hashPw = (pw: string, salt: string) => crypto.scryptSync(pw, salt, 64).toString("hex");

export function samePw(pw: string, u: User): boolean {
  const a = Buffer.from(hashPw(pw, u.salt), "hex");
  const b = Buffer.from(u.hash, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function setSession(userId: string) {
  const body = `${userId}.${Date.now() + DAYS * 86400000}`;
  (await cookies()).set(COOKIE, `${body}.${sign(body)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DAYS * 86400,
  });
}

export async function clearSession() {
  (await cookies()).delete(COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return null;
  const i = v.lastIndexOf(".");
  const body = v.slice(0, i);
  const sig = v.slice(i + 1);
  const exp = sign(body);
  if (sig.length !== exp.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(exp))) return null;
  const [uid, until] = body.split(".");
  if (Number(until) < Date.now()) return null;
  await loadDb();
  return db().users.find((u) => u.id === uid) ?? null;
}

// Защита от подбора пароля: 10 попыток за 10 минут с одного IP
const tries = new Map<string, number[]>();
export function throttled(key: string, max = 10): boolean {
  const now = Date.now();
  const arr = (tries.get(key) || []).filter((t) => now - t < 10 * 60_000);
  arr.push(now);
  tries.set(key, arr);
  return arr.length > max;
}
export const ipOf = (req: Request) => (req.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
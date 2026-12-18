import crypto from "crypto";
import { ipOf, throttled } from "./auth";

const h = (s: string) => crypto.createHash("sha256").update(s).digest();

/** Проверка ключа администратора из заголовка x-admin-key. Неверные попытки ограничены. */
export function adminCheck(req: Request): "ok" | "denied" | "throttled" {
  const real = process.env.ADMIN_KEY || "";
  const given = req.headers.get("x-admin-key") || "";
  if (real.length >= 16 && crypto.timingSafeEqual(h(real), h(given))) return "ok";
  return throttled(`admin:${ipOf(req)}`, 5) ? "throttled" : "denied";
}

export const adminFail = (c: "denied" | "throttled") =>
  Response.json({ error: c }, { status: c === "throttled" ? 429 : 401 });   
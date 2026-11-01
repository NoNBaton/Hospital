import crypto from "crypto";

const BOT = () => process.env.TELEGRAM_BOT_TOKEN || "";

function key(): Buffer {
  const secret = process.env.TELEGRAM_TOKEN_SECRET || BOT();
  return crypto.createHash("sha256").update(secret).digest();
}

/** chat_id -> непрозрачный токен (браузер не видит chat_id) */
export function sealChat(chatId: number): string {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(String(chatId), "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), enc]).toString("base64url");
}

export function openChat(token: string): number | null {
  try {
    const buf = Buffer.from(token, "base64url");
    const d = crypto.createDecipheriv("aes-256-gcm", key(), buf.subarray(0, 12));
    d.setAuthTag(buf.subarray(12, 28));
    const dec = Buffer.concat([d.update(buf.subarray(28)), d.final()]).toString("utf8");
    const n = Number(dec);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

export async function tg<T = any>(method: string, body?: unknown): Promise<T> {
  const r = await fetch(`https://api.telegram.org/bot${BOT()}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
    cache: "no-store",
  });
  return (await r.json()) as T;
}
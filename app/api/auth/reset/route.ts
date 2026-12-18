import crypto from "crypto";
import { NextResponse } from "next/server";
import { loadDb, save } from "@/lib/server/db";
import { hashPw, ipOf, samePw, setSession, throttled } from "@/lib/server/auth";
import { normalizeWord } from "@/lib/server/secretWord";
import { notifyAdmin } from "@/lib/server/notify";
export const runtime = "nodejs";

const MAX_FAILS = 5;
const LOCK_MS = 60 * 60_000;

export async function POST(req: Request) {
  try {
    if (throttled(`reset:${ipOf(req)}`)) return NextResponse.json({ error: "too_many" }, { status: 429 });
    const b = (await req.json().catch(() => ({}))) as { email?: string; password?: string; secretWord?: string };
    const email = String(b.email || "").trim().toLowerCase();
    const pw = String(b.password || "");
    const word = normalizeWord(b.secretWord);
    if (pw.length < 8 || pw.length > 100) return NextResponse.json({ error: "bad_password" }, { status: 400 });

    const user = (await loadDb()).users.find((u) => u.email === email);
    if (!user?.secretHash || !user.secretSalt) return NextResponse.json({ error: "wrong_word" }, { status: 401 });
    if ((user.resetLockUntil ?? 0) > Date.now()) return NextResponse.json({ error: "locked" }, { status: 429 });

    // счётчик хранится в базе, поэтому подбор слова не обойти сменой IP или перезапуском сервера
    if (!samePw(word, { ...user, salt: user.secretSalt, hash: user.secretHash })) {
      user.resetFails = (user.resetFails ?? 0) + 1;
      const locked = user.resetFails >= MAX_FAILS;
      if (locked) {
        user.resetFails = 0;
        user.resetLockUntil = Date.now() + LOCK_MS;
      }
      await save();
      return NextResponse.json({ error: locked ? "locked" : "wrong_word" }, { status: locked ? 429 : 401 });
    }

    user.salt = crypto.randomBytes(16).toString("hex");
    user.hash = hashPw(pw, user.salt);
    user.resetFails = 0;
    user.resetLockUntil = 0;
    await save();
    await setSession(user.id);
    await notifyAdmin(`Новая регистрация: ${email} (${user.name})`);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("reset failed:", e);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
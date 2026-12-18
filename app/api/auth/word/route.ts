import crypto from "crypto";
import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { loadDb, save, type User } from "@/lib/server/db";
import { hashPw, ipOf, samePw, throttled } from "@/lib/server/auth";
import { normalizeWord } from "@/lib/server/secretWord";

export const runtime = "nodejs";

type U = User & {
  codeSalt?: string;
  codeHash?: string;
  codeUntil?: number;
  codeTries?: number;
  codeSends?: number[];
};

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  try {
    if (throttled(`word:${ipOf(req)}`)) return fail("too_many", 429);
    const b = (await req.json().catch(() => ({}))) as { email?: string; code?: string; secretWord?: string };
    const email = String(b.email || "").trim().toLowerCase();
    const user = (await loadDb()).users.find((u) => u.email === email) as U | undefined;

    // Шаг 1: отправить код
    if (!b.code) {
      if (!user) return NextResponse.json({ ok: true }); // не раскрываем, есть ли такой email
      const now = Date.now();
      const sends = (user.codeSends ?? []).filter((t) => now - t < 86_400_000);
      if (sends.length >= 5 || now - (sends.at(-1) ?? 0) < 60_000) return fail("too_many", 429);

      const code = String(crypto.randomInt(100000, 1000000));
      user.codeSalt = crypto.randomBytes(16).toString("hex");
      user.codeHash = hashPw(code, user.codeSalt);
      user.codeUntil = now + 10 * 60_000;
      user.codeTries = 0;
      user.codeSends = [...sends, now];
      await save();

      const mail = nodemailer.createTransport({
        service: "gmail",
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
      await mail.sendMail({
        from: `"Navbat-free" <${process.env.SMTP_USER}>`,
        to: user.email,
        subject: "Navbat-free: код / code",
        text: `Ваш код: ${code}\nTasdiqlash kodi: ${code}\nYour code: ${code}\n\n10 минут / daqiqa / minutes.`,
      });
      return NextResponse.json({ ok: true });
    }

    // Шаг 2: проверить код и сохранить новое слово
    const word = normalizeWord(b.secretWord);
    if (word.length < 3 || word.length > 40) return fail("bad_word");
    if (!user?.codeHash || !user.codeSalt || (user.codeUntil ?? 0) < Date.now() || (user.codeTries ?? 0) >= 5)
      return fail("bad_code", 401);

    if (!samePw(String(b.code).trim(), { ...user, salt: user.codeSalt, hash: user.codeHash })) {
      user.codeTries = (user.codeTries ?? 0) + 1;
      await save();
      return fail("bad_code", 401);
    }

    user.secretSalt = crypto.randomBytes(16).toString("hex");
    user.secretHash = hashPw(word, user.secretSalt);
    user.codeHash = "";
    user.resetFails = 0;
    user.resetLockUntil = 0;
    await save();
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("word reset failed:", e);
    return fail("server", 500);
  }
}
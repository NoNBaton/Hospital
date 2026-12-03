import crypto from "crypto";
import { NextResponse } from "next/server";
import { loadDb, newId, save } from "@/lib/server/db";
import { hashPw, ipOf, setSession, throttled } from "@/lib/server/auth";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    if (throttled(ipOf(req))) return NextResponse.json({ error: "too_many" }, { status: 429 });
    const b = (await req.json().catch(() => ({}))) as { email?: string; password?: string; name?: string };
    const email = String(b.email || "").trim().toLowerCase().slice(0, 120);
    const pw = String(b.password || "");
    const name = String(b.name || "").trim().slice(0, 40);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ error: "bad_email" }, { status: 400 });
    if (pw.length < 8 || pw.length > 100) return NextResponse.json({ error: "bad_password" }, { status: 400 });
    const d = await loadDb();
    if (d.users.some((u) => u.email === email)) return NextResponse.json({ error: "exists" }, { status: 409 });
    const salt = crypto.randomBytes(16).toString("hex");
    const user = {
      id: newId(),
      email,
      name: name || email.split("@")[0],
      salt,
      hash: hashPw(pw, salt),
      createdAt: new Date().toISOString(),
      planUntil: null,
    };
    const member = { id: newId(), userId: user.id, name: "" };
    d.users.push(user);
    d.members.push(member);
    try {
      await save();
    } catch (err) {
      // откат, чтобы неудачная запись не оставила «призрачного» пользователя в памяти
      d.users.pop();
      d.members.pop();
      throw err;
    }
    await setSession(user.id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("register failed:", e);
    return NextResponse.json({ error: "server", detail: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
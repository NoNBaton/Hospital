import { NextResponse } from "next/server";
import { loadDb } from "@/lib/server/db";
import { ipOf, samePw, setSession, throttled } from "@/lib/server/auth";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    if (throttled(ipOf(req))) return NextResponse.json({ error: "too_many" }, { status: 429 });
    const b = (await req.json().catch(() => ({}))) as { email?: string; password?: string };
    const email = String(b.email || "").trim().toLowerCase();
    const user = (await loadDb()).users.find((u) => u.email === email);
    if (!user || !samePw(String(b.password || ""), user)) {
      return NextResponse.json({ error: "bad_credentials" }, { status: 401 });
    }
    await setSession(user.id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("login failed:", e);
    return NextResponse.json({ error: "server", detail: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
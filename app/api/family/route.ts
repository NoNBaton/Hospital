import { NextResponse } from "next/server";
import { currentUser } from "@/lib/server/auth";
import { db, isPaid, newId, save, snapshot } from "@/lib/server/db";
import { FAMILY_MAX_MEMBERS } from "@/lib/pricing";

export const runtime = "nodejs";

const METHODS = ["card", "payme", "click"];

export async function POST(req: Request) {
  try {
    const u = await currentUser();
    if (!u) return NextResponse.json({ error: "auth" }, { status: 401 });
    const b = (await req.json().catch(() => ({}))) as { action?: string; on?: boolean; method?: string; name?: string };
    const d = db();

    if (b.action === "plan") {
      // Фейковая оплата. Настоящий Payme/Click будет ставить planUntil вебхуком.
      if (process.env.DEMO_PAYMENTS !== "1") return NextResponse.json({ error: "payments_required" }, { status: 403 });
      if (b.on) {
        if (!METHODS.includes(String(b.method))) return NextResponse.json({ error: "bad_method" }, { status: 400 });
        // Продление считается от конца текущей подписки, если она ещё действует
        const from = Math.max(Date.now(), u.planUntil ? new Date(u.planUntil).getTime() : 0);
        u.planUntil = new Date(from + 30 * 86400000).toISOString();
      } else {
        u.planUntil = null;
      }
      await save();
    } else if (b.action === "member") {
      if (!isPaid(u)) return NextResponse.json({ error: "plan_required" }, { status: 402 });
      const name = String(b.name || "").trim().slice(0, 30);
      if (!name) return NextResponse.json({ error: "bad_name" }, { status: 400 });
      if (d.members.filter((m) => m.userId === u.id).length >= FAMILY_MAX_MEMBERS) {
        return NextResponse.json({ error: "max_members" }, { status: 400 });
      }
      d.members.push({ id: newId(), userId: u.id, name });
      await save();
    } else {
      return NextResponse.json({ error: "bad_action" }, { status: 400 });
    }
    return NextResponse.json(snapshot(u));
  } catch (e) {
    console.error("/api/family failed:", e);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
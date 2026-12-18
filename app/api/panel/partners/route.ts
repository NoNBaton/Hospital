import { NextResponse } from "next/server";
import { loadDb, newId, save } from "@/lib/server/db";
import { adminCheck, adminFail } from "@/lib/server/admin";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const c = adminCheck(req);
  if (c !== "ok") return adminFail(c);
  const b = (await req.json().catch(() => ({}))) as { match?: string; until?: string };
  const match = String(b.match || "").trim().slice(0, 80);
  const until = String(b.until || "");
  if (match.length < 4 || Number.isNaN(Date.parse(until))) return NextResponse.json({ error: "bad_input" }, { status: 400 });
  const d = await loadDb();
  d.partners.push({ id: newId(), match, until });
  await save();
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const c = adminCheck(req);
  if (c !== "ok") return adminFail(c);
  const b = (await req.json().catch(() => ({}))) as { id?: string };
  const d = await loadDb();
  d.partners = d.partners.filter((p) => p.id !== b.id);
  await save();
  return NextResponse.json({ ok: true });
}
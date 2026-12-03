import crypto from "crypto";
import { NextResponse } from "next/server";
import { loadDb, newId, save } from "@/lib/server/db";

export const runtime = "nodejs";

function allowed(req: Request): boolean {
  const key = process.env.ADMIN_KEY || "";
  const got = req.headers.get("x-admin-key") || "";
  return key.length >= 16 && got.length === key.length && crypto.timingSafeEqual(Buffer.from(got), Buffer.from(key));
}

export async function GET(req: Request) {
  if (!allowed(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  return NextResponse.json({ partners: (await loadDb()).partners });
}

// {"match":"acibadem","days":30}: часть названия (от 4 символов) или OSM-id вроде "w123456"
export async function POST(req: Request) {
  if (!allowed(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const b = (await req.json().catch(() => ({}))) as { match?: string; days?: number };
  const match = String(b.match || "").trim();
  const days = Math.min(366, Math.max(1, Number(b.days) || 30));
  if (match.length < 4 && !/^[nwr]\d+$/.test(match)) return NextResponse.json({ error: "bad_match" }, { status: 400 });
  const row = { id: newId(), match, until: new Date(Date.now() + days * 86400000).toISOString() };
  (await loadDb()).partners.push(row);
  await save();
  return NextResponse.json(row);
}

// {"id":"..."}: снять партнёра досрочно
export async function DELETE(req: Request) {
  if (!allowed(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const b = (await req.json().catch(() => ({}))) as { id?: string };
  const d = await loadDb();
  d.partners = d.partners.filter((p) => p.id !== b.id);
  await save();
  return NextResponse.json({ ok: true });
}
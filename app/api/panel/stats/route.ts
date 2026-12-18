import { NextResponse } from "next/server";
import { isPaid, loadDb } from "@/lib/server/db";
import { adminCheck, adminFail } from "@/lib/server/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const c = adminCheck(req);
  if (c !== "ok") return adminFail(c);
  const d = await loadDb();
  const now = Date.now();
  const DAY = 86_400_000;
  const within = (iso: string, days: number) => now - Date.parse(iso) < days * DAY;
  const month = new Date().toISOString().slice(0, 7);

  const perDay = Array.from({ length: 14 }, (_, i) => {
    const day = new Date(now - (13 - i) * DAY).toISOString().slice(0, 10);
    return { day, n: d.users.filter((u) => u.createdAt.slice(0, 10) === day).length };
  });

  const analyses = new Map<string, number>();
  for (const e of d.entries) analyses.set(e.userId, (analyses.get(e.userId) ?? 0) + 1);

  return NextResponse.json({
    users: {
      total: d.users.length,
      today: d.users.filter((u) => within(u.createdAt, 1)).length,
      week: d.users.filter((u) => within(u.createdAt, 7)).length,
      month: d.users.filter((u) => within(u.createdAt, 30)).length,
      paid: d.users.filter(isPaid).length,
    },
    analyses: {
      total: d.entries.length,
      thisMonth: d.entries.filter((e) => e.at.slice(0, 7) === month).length,
    },
    perDay,
    recent: [...d.users]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 30)
      .map((u) => ({
        email: u.email,
        name: u.name,
        createdAt: u.createdAt,
        paid: isPaid(u),
        analyses: analyses.get(u.id) ?? 0,
      })),
    partners: d.partners,
  });
}
import { NextRequest, NextResponse } from "next/server";
import { sealChat, tg } from "@/lib/telegram";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!process.env.TELEGRAM_BOT_TOKEN) {
    return NextResponse.json({ error: "no_bot" }, { status: 501 });
  }
  const code = req.nextUrl.searchParams.get("code") || "";
  // Telegram разрешает в start-параметре только эти символы, до 64
  if (!/^[A-Za-z0-9_-]{4,64}$/.test(code)) {
    return NextResponse.json({ error: "bad_code" }, { status: 400 });
  }

  const res = await tg<{ ok: boolean; result?: any[]; description?: string }>("getUpdates", {
    offset: -100,
    limit: 100,
    allowed_updates: ["message"],
  });

  if (!res.ok) {
    // чаще всего: у бота включён webhook
    return NextResponse.json({ error: "tg_error", detail: res.description }, { status: 502 });
  }

  const hit = [...(res.result ?? [])]
    .reverse()
    .find((u) => u.message?.text === `/start ${code}` && u.message?.chat?.type === "private");

  if (!hit) return NextResponse.json({ pending: true });
  return NextResponse.json({ token: sealChat(hit.message.chat.id) });
}
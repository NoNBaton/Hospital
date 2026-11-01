import { NextRequest, NextResponse } from "next/server";
import { openChat, tg } from "@/lib/telegram";

export async function POST(req: NextRequest) {
  let body: { token?: string; text?: string } = {};
  try {
    body = await req.json();
  } catch {}
  const chatId = body.token ? openChat(body.token) : null;
  const text = (body.text || "").trim().slice(0, 1000);
  if (chatId === null || !text) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const r = await tg<{ ok: boolean }>("sendMessage", { chat_id: chatId, text });
  return NextResponse.json({ ok: r.ok }, { status: r.ok ? 200 : 502 });
}
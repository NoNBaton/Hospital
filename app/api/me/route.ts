import { NextResponse } from "next/server";
import { currentUser } from "@/lib/server/auth";
import { snapshot } from "@/lib/server/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const u = await currentUser();
    return NextResponse.json(u ? snapshot(u) : { user: null, members: [], entries: [] });
  } catch (e) {
    console.error("/api/me failed:", e);
    return NextResponse.json({ user: null, members: [], entries: [] });
  }
}
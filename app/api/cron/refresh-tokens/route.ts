import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/supabase";
export async function GET(req: NextRequest) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return new NextResponse("Unauthorized", { status: 401 });
  const soon = new Date(Date.now() + 10 * 864e5).toISOString();
  const { data } = await db.from("ig_accounts").select("id,access_token").lt("token_expires_at", soon);
  let ok = 0, failed = 0;
  for (const a of data ?? []) {
    const j = await (await fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${a.access_token}`)).json();
    if (j.access_token) { await db.from("ig_accounts").update({ access_token: j.access_token, token_expires_at: new Date(Date.now() + j.expires_in * 1000).toISOString() }).eq("id", a.id); ok++; } else failed++;
  }
  return NextResponse.json({ refreshed: ok, failed });
}

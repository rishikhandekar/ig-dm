import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { sessionAccountId } from "@/lib/session";
export async function GET() {
  const id = await sessionAccountId(); if (!id) return NextResponse.json({ error: "Not connected" }, { status: 401 });
  const count = async (col?: string) => { let q = db.from("automation_logs").select("id", { count: "exact", head: true }).eq("ig_account_id", id); if (col) q = q.eq(col, "success"); return (await q).count ?? 0; };
  const [replies, dms, total, active, feed, acc] = await Promise.all([count("reply_status"), count("dm_status"), count(),
    db.from("automations").select("id", { count: "exact", head: true }).eq("ig_account_id", id).eq("active", true).then(r => r.count ?? 0),
    db.from("automation_logs").select("*, automations(media_thumb_url, media_caption)").eq("ig_account_id", id).order("created_at", { ascending: false }).limit(30),
    db.from("ig_accounts").select("username").eq("id", id).single()]);
  return NextResponse.json({ username: acc.data?.username, active, replies, dms, rate: total ? Math.round((dms / total) * 100) : 0, feed: feed.data ?? [] });
}

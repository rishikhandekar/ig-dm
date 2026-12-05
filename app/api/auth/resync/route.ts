import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { sessionAccountId } from "@/lib/session";
import { GRAPH } from "@/lib/instagram";
export async function POST() {
  const id = await sessionAccountId(); if (!id) return NextResponse.json({ error: "Not connected" }, { status: 401 });
  const { data: a } = await db.from("ig_accounts").select("access_token,ig_user_id").eq("id", id).single();
  try {
    const r = await fetch(`${GRAPH}/${a!.ig_user_id}/subscribed_apps?subscribed_fields=comments&access_token=${a!.access_token}`, { method: "POST" });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return NextResponse.json({ error: j?.error?.message || "Meta refused the subscription." }, { status: 502 });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Could not reach Meta." }, { status: 502 }); }
}

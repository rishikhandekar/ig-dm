import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { sessionAccountId } from "@/lib/session";
const no = () => NextResponse.json({ error: "Not connected" }, { status: 401 });
export async function GET() {
  const id = await sessionAccountId(); if (!id) return no();
  const { data } = await db.from("automations").select("*").eq("ig_account_id", id).order("created_at", { ascending: false });
  return NextResponse.json(data ?? []);
}
export async function POST(req: NextRequest) {
  const id = await sessionAccountId(); if (!id) return no();
  const b = await req.json();
  if (!b.dm_text?.trim()) return NextResponse.json({ error: "Write the DM message first." }, { status: 400 });
  if (b.match_mode !== "any" && !b.keywords?.length) return NextResponse.json({ error: "Add at least one keyword." }, { status: 400 });
  const { data, error } = await db.from("automations").insert({ ig_account_id: id, name: b.name || "Untitled", media_id: b.media_id || null, match_mode: b.match_mode,
    keywords: b.keywords ?? [], reply_enabled: !!b.reply_enabled, reply_variations: b.reply_variations ?? [], dm_text: b.dm_text, dm_link: b.dm_link || null, dm_button_label: b.dm_button_label || null, media_thumb_url: b.media_thumb_url || null, media_caption: b.media_caption ? String(b.media_caption).slice(0, 80) : null }).select().single();
  return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json(data);
}

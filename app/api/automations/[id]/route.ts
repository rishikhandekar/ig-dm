import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { sessionAccountId } from "@/lib/session";
type Ctx = { params: Promise<{ id: string }> };
const no = () => NextResponse.json({ error: "Not connected" }, { status: 401 });
export async function GET(_: NextRequest, { params }: Ctx) {
  const acc = await sessionAccountId(); if (!acc) return no();
  const { id } = await params;
  const { data } = await db.from("automations").select("*").eq("id", id).eq("ig_account_id", acc).maybeSingle();
  return data ? NextResponse.json(data) : NextResponse.json({ error: "Automation not found" }, { status: 404 });
}
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const acc = await sessionAccountId(); if (!acc) return no();
  const { id } = await params, b = await req.json();
  const f: Record<string, unknown> = {};
  if (typeof b.active === "boolean") f.active = b.active;
  if (b.dm_text !== undefined) {
    if (!String(b.dm_text).trim()) return NextResponse.json({ error: "Write the DM message first." }, { status: 400 });
    if (b.match_mode !== "any" && !b.keywords?.length) return NextResponse.json({ error: "Add at least one keyword." }, { status: 400 });
    Object.assign(f, { media_id: b.media_id || null, match_mode: b.match_mode, keywords: b.keywords ?? [], reply_enabled: !!b.reply_enabled, reply_variations: b.reply_variations ?? [],
      dm_text: b.dm_text, dm_link: b.dm_link || null, dm_button_label: b.dm_button_label || null, media_thumb_url: b.media_thumb_url || null,
      media_caption: b.media_caption ? String(b.media_caption).slice(0, 80) : null, name: b.name || "Untitled" });
  }
  const { data, error } = await db.from("automations").update(f).eq("id", id).eq("ig_account_id", acc).select().maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return data ? NextResponse.json(data) : NextResponse.json({ error: "Automation not found" }, { status: 404 });
}
export async function DELETE(_: NextRequest, { params }: Ctx) {
  const acc = await sessionAccountId(); if (!acc) return no();
  const { id } = await params;
  const { error } = await db.from("automations").delete().eq("id", id).eq("ig_account_id", acc);
  return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json({ ok: true });
}

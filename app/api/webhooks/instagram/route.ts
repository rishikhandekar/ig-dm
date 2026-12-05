import { NextRequest, NextResponse, after } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { db } from "@/lib/supabase";
import { GRAPH, igPost, matches } from "@/lib/instagram";

export const maxDuration = 30;

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  if (p.get("hub.mode") === "subscribe" && p.get("hub.verify_token") === process.env.WEBHOOK_VERIFY_TOKEN)
    return new NextResponse(p.get("hub.challenge") ?? "", { status: 200 });
  return new NextResponse("Forbidden", { status: 403 });
}

export async function POST(req: NextRequest) {
  const raw = await req.text();
  const given = req.headers.get("x-hub-signature-256") ?? "";
  const want = "sha256=" + createHmac("sha256", process.env.INSTAGRAM_APP_SECRET!).update(raw).digest("hex");
  if (given.length !== want.length || !timingSafeEqual(Buffer.from(given), Buffer.from(want))) return new NextResponse("Bad signature", { status: 401 });
  after(() => handle(JSON.parse(raw)).catch(e => console.error("webhook", e)));
  return new NextResponse("OK", { status: 200 });
}

async function handle(body: any) {
  for (const entry of body.entry ?? []) for (const ch of entry.changes ?? []) {
    if (ch.field !== "comments") continue;
    const v = ch.value, igUserId = String(entry.id);
    const cid: string | undefined = v?.id || v?.comment_id;
    if (!cid || !v.text || String(v.from?.id) === igUserId) continue;
    const { data: acc } = await db.from("ig_accounts").select("id,access_token").eq("ig_user_id", igUserId).maybeSingle();
    if (!acc) continue;
    const mediaId = v.media?.id as string | undefined;
    const { data: rules } = await db.from("automations").select("*").eq("ig_account_id", acc.id).eq("active", true)
      .or(mediaId ? `media_id.is.null,media_id.eq.${mediaId}` : "media_id.is.null");
    const rule = (rules ?? []).sort((a, b) => Number(!!b.media_id) - Number(!!a.media_id)).find(r => matches(r, v.text));
    if (!rule) continue;
    const { error: dup } = await db.from("automation_logs").insert({ automation_id: rule.id, ig_account_id: acc.id, comment_id: cid,
      media_id: mediaId, username: v.from?.username, comment_text: v.text });
    if (dup) continue; // unique(comment_id): already handled
    const upd: Record<string, string | null> = {};
    const errs: string[] = [];
    if (rule.reply_enabled && rule.reply_variations.length) {
      const msg = rule.reply_variations[Math.floor(Math.random() * rule.reply_variations.length)];
      try { await igPost(`${GRAPH}/${cid}/replies`, acc.access_token, { message: msg }); upd.reply_status = "success"; }
      catch (e: any) { upd.reply_status = "error"; errs.push(`reply: ${e.message}`); }
    }
    try {
      let message: any = { text: [rule.dm_text, rule.dm_link].filter(Boolean).join("\n\n") };
      if (rule.dm_link && rule.dm_button_label) message = { attachment: { type: "template", payload: { template_type: "button", text: rule.dm_text.slice(0, 640),
        buttons: [{ type: "web_url", url: rule.dm_link, title: rule.dm_button_label.slice(0, 20) }] } } };
      await igPost(`${GRAPH}/${igUserId}/messages`, acc.access_token, { recipient: { comment_id: cid }, message });
      upd.dm_status = "success";
    } catch (e: any) { upd.dm_status = "error"; errs.push(`dm: ${e.message}`); }
    upd.error = errs.join(" | ") || null;
    await db.from("automation_logs").update(upd).eq("comment_id", cid);
  }
}

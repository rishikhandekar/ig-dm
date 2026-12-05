import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { sign } from "@/lib/session";
import { GRAPH } from "@/lib/instagram";

// Unified Login returns a non-expiring system-user token; token_expires_at is NOT NULL, so store a far-future date.
const NON_EXPIRING = "2099-12-31T00:00:00.000Z";

export async function GET(req: NextRequest) {
  const app = process.env.NEXT_PUBLIC_APP_URL!, q = req.nextUrl.searchParams;
  const fail = (m: string) => NextResponse.redirect(`${app}/?error=${encodeURIComponent(m)}`);
  const code = q.get("code");
  if (!code || q.get("state") !== req.cookies.get("ig_state")?.value) return fail("Instagram login was cancelled or expired. Try again.");

  const tok = await (await fetch(`${GRAPH}/oauth/access_token?` + new URLSearchParams({
    client_id: process.env.INSTAGRAM_APP_ID!, client_secret: process.env.INSTAGRAM_APP_SECRET!,
    redirect_uri: `${app}/api/auth/instagram/callback`, code }))).json();
  if (!tok.access_token) { console.error("token exchange", JSON.stringify(tok)); return fail(tok?.error?.message || "Meta rejected the login. Check your app ID, secret and redirect URI."); }
  const token: string = tok.access_token;

  const acc = await (await fetch(`${GRAPH}/me/assigned_instagram_accounts?fields=id,username&access_token=${token}`)).json();
  const ig = acc?.data?.[0];
  if (!ig?.id) { console.error("assigned_instagram_accounts", JSON.stringify(acc)); return fail("No Instagram account was connected. Choose an Instagram professional account during login."); }

  const { data, error } = await db.from("ig_accounts").upsert({ ig_user_id: String(ig.id), username: ig.username ?? String(ig.id), access_token: token,
    token_expires_at: tok.expires_in ? new Date(Date.now() + tok.expires_in * 1000).toISOString() : NON_EXPIRING }, { onConflict: "ig_user_id" }).select("id").single();
  if (error || !data) { console.error("save account", error); return fail("Could not save your account."); }

  try {
    const sub = await fetch(`${GRAPH}/${ig.id}/subscribed_apps?subscribed_fields=comments&access_token=${token}`, { method: "POST" });
    if (!sub.ok) console.error("subscribed_apps failed", sub.status, await sub.text());
  } catch (e) { console.error("subscribed_apps error", e); }

  const res = NextResponse.redirect(`${app}/dashboard`);
  res.cookies.set("ig_session", sign(data.id), { httpOnly: true, secure: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 30, path: "/" });
  return res;
}

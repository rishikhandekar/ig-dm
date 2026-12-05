import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { sign } from "@/lib/session";
export async function GET(req: NextRequest) {
  const app = process.env.NEXT_PUBLIC_APP_URL!, q = req.nextUrl.searchParams;
  const fail = (m: string) => NextResponse.redirect(`${app}/?error=${encodeURIComponent(m)}`);
  const code = q.get("code");
  if (!code || q.get("state") !== req.cookies.get("ig_state")?.value) return fail("Instagram login was cancelled or expired. Try again.");
  const short = await (await fetch("https://api.instagram.com/oauth/access_token", { method: "POST",
    body: new URLSearchParams({ client_id: process.env.INSTAGRAM_APP_ID!, client_secret: process.env.INSTAGRAM_APP_SECRET!, grant_type: "authorization_code",
      redirect_uri: `${app}/api/auth/instagram/callback`, code: code.replace(/#_$/, "") }) })).json();
  if (!short.access_token) return fail("Instagram rejected the login. Check your app ID, secret and redirect URI.");
  const long = await (await fetch(`https://graph.instagram.com/access_token?grant_type=ig_exchange_token&client_secret=${process.env.INSTAGRAM_APP_SECRET}&access_token=${short.access_token}`)).json();
  if (!long.access_token) return fail("Could not get a long-lived token.");
  const me = await (await fetch(`https://graph.instagram.com/v25.0/me?fields=user_id,username&access_token=${long.access_token}`)).json();
  const igId = String(me.user_id ?? short.user_id);
  const { data, error } = await db.from("ig_accounts").upsert({ ig_user_id: igId, username: me.username, access_token: long.access_token,
    token_expires_at: new Date(Date.now() + long.expires_in * 1000).toISOString() }, { onConflict: "ig_user_id" }).select("id").single();
  if (error || !data) return fail("Could not save your account.");
  try {
    const sub = await fetch(`https://graph.instagram.com/v25.0/me/subscribed_apps?subscribed_fields=comments&access_token=${long.access_token}`, { method: "POST" });
    if (!sub.ok) console.error("subscribed_apps failed", sub.status, await sub.text());
  } catch (e) { console.error("subscribed_apps error", e); }
  const res = NextResponse.redirect(`${app}/dashboard`);
  res.cookies.set("ig_session", sign(data.id), { httpOnly: true, secure: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 30, path: "/" });
  return res;
}

import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
export async function GET() {
  const state = randomBytes(16).toString("hex");
  const u = new URL("https://www.instagram.com/oauth/authorize");
  u.search = new URLSearchParams({ client_id: process.env.INSTAGRAM_APP_ID!, redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/instagram/callback`,
    response_type: "code", state, scope: "instagram_business_basic,instagram_business_manage_comments,instagram_business_manage_messages" }).toString();
  const res = NextResponse.redirect(u);
  res.cookies.set("ig_state", state, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 600, path: "/" });
  return res;
}

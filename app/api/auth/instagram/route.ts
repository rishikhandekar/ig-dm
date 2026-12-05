import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
export async function GET() {
  const state = randomBytes(16).toString("hex");
  const u = new URL("https://www.facebook.com/dialog/oauth");
  u.search = new URLSearchParams({
    client_id: process.env.INSTAGRAM_APP_ID!, config_id: process.env.META_CONFIG_ID!,
    redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/instagram/callback`,
    response_type: "code", override_default_response_type: "true", prompt: "login", state }).toString();
  const res = NextResponse.redirect(u);
  res.cookies.set("ig_state", state, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 600, path: "/" });
  return res;
}

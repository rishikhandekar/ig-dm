import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { sessionAccountId } from "@/lib/session";
export async function GET() {
  const id = await sessionAccountId(); if (!id) return NextResponse.json({ error: "Not connected" }, { status: 401 });
  const { data: a } = await db.from("ig_accounts").select("access_token").eq("id", id).single();
  const r = await fetch(`https://graph.instagram.com/v25.0/me/media?fields=id,caption,media_type,media_product_type,thumbnail_url,media_url,permalink&limit=24&access_token=${a!.access_token}`);
  return NextResponse.json(await r.json(), { status: r.status });
}

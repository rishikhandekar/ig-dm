import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";
const sig = (v: string) => createHmac("sha256", process.env.INSTAGRAM_APP_SECRET!).update(v).digest("hex");
export const sign = (id: string) => `${id}.${sig(id)}`;
export async function sessionAccountId(): Promise<string | null> {
  const c = (await cookies()).get("ig_session")?.value; if (!c) return null;
  const [id, s] = c.split("."); if (!id || !s) return null;
  const a = Buffer.from(s), b = Buffer.from(sig(id));
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}

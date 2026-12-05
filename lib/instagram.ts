export const GRAPH = "https://graph.instagram.com/v25.0";
export async function igPost(url: string, token: string, body: unknown) {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j?.error?.message || `HTTP ${r.status}`);
  return j;
}
export const matches = (a: { match_mode: string; keywords: string[] }, text: string) => {
  const t = text.trim().toLowerCase();
  if (a.match_mode === "any") return true;
  const ks = a.keywords.map(k => k.trim().toLowerCase()).filter(Boolean);
  return a.match_mode === "exact" ? ks.includes(t) : ks.some(k => t.includes(k));
};

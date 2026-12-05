"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Pencil, Trash2, RefreshCw } from "lucide-react";
import Nav from "@/components/Nav";
import Thumb from "@/components/Thumb";
import { useToast } from "@/components/Toast";
type Log = { id: string; username: string; comment_text: string; reply_status: string; dm_status: string; error?: string; automations?: { media_thumb_url?: string; media_caption?: string } | null };
type Auto = { id: string; name: string; media_id: string | null; match_mode: string; keywords: string[]; active: boolean; media_thumb_url?: string; media_caption?: string };
type Stats = { username: string; active: number; replies: number; dms: number; rate: number; feed: Log[] };
const Badge = ({ s }: { s: string }) => <span className={`px-2 py-0.5 rounded-full text-xs ${s === "success" ? "bg-emerald-500/20 text-emerald-500" : s === "error" ? "bg-red-500/20 text-red-500" : "bg-amber-500/20 text-amber-500"}`}>{s}</span>;
export default function Dashboard() {
  const [s, setS] = useState<Stats | null>(null), [autos, setAutos] = useState<Auto[] | null>(null), [err, setErr] = useState("");
  const { show, node } = useToast();
  const load = useCallback(async () => {
    try {
      const [a, b] = await Promise.all([fetch("/api/stats"), fetch("/api/automations")]);
      if (!a.ok || !b.ok) throw new Error();
      setS(await a.json()); setAutos(await b.json());
    } catch { setErr("Connect your Instagram account to see activity."); }
  }, []);
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, [load]);
  const toggle = async (a: Auto) => { const r = await fetch(`/api/automations/${a.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ active: !a.active }) }); show(r.ok ? (a.active ? "Automation paused" : "Automation resumed") : "Could not update automation", !r.ok); load(); };
  const del = async (a: Auto) => { if (!window.confirm("Delete this automation? Past activity stays in your feed.")) return; const r = await fetch(`/api/automations/${a.id}`, { method: "DELETE" }); show(r.ok ? "Automation deleted" : "Could not delete automation", !r.ok); load(); };
  const resync = async () => { const r = await fetch("/api/auth/resync", { method: "POST" }); const j = await r.json().catch(() => ({})); show(r.ok ? "Webhook re-synced" : j.error || "Re-sync failed", !r.ok); };
  if (err) return <main className="max-w-5xl mx-auto px-5 py-8"><Nav /><p>{err}</p><a className="underline" href="/api/auth/instagram">Connect Instagram</a></main>;
  const kpis: [string, string | number][] = s ? [["Active automations", s.active], ["Comments replied", s.replies], ["DMs sent", s.dms], ["DM success rate", s.rate + "%"]] : [];
  return (
    <main className="max-w-5xl mx-auto px-5 py-8">
      <Nav>
        <button onClick={resync} className="glass px-3 py-2 text-sm flex items-center gap-1.5"><RefreshCw size={14} />Re-sync webhook</button>
        <Link href="/dashboard/builder" className="grad text-white px-4 py-2 rounded-xl text-sm font-semibold">New automation</Link>
      </Nav>
      <h1 className="text-2xl font-bold mb-4">{s ? `@${s.username}` : <span className="skel inline-block h-7 w-40 align-middle" />}</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {s ? kpis.map(([l, v]) => <div key={l} className="glass p-4"><p className="text-3xl font-bold">{v}</p><p className="text-sm mut">{l}</p></div>) : [0, 1, 2, 3].map(i => <div key={i} className="skel h-20" />)}
      </div>
      <h2 className="font-semibold mt-8 mb-3">Automations</h2>
      <div className="grid sm:grid-cols-2 gap-3">
        {!autos && [0, 1].map(i => <div key={i} className="skel h-24" />)}
        {autos?.length === 0 && <p className="glass p-5 text-sm mut sm:col-span-2">No automations yet. Choose New automation to reply to comments on a Reel.</p>}
        {autos?.map(a => (
          <div key={a.id} className={`glass p-3 flex gap-3 ${a.active ? "" : "opacity-60"}`}>
            <Thumb src={a.media_thumb_url} className="w-16 h-20 rounded-lg shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-medium truncate">{a.media_id ? a.media_caption || "Selected Reel" : "Any Reel or post"}</p>
              <p className="text-xs mut truncate">{a.match_mode === "any" ? "Any comment" : `${a.match_mode === "exact" ? "Exactly" : "Contains"}: ${a.keywords.join(", ")}`}</p>
              <div className="flex items-center gap-1 mt-2">
                <button onClick={() => toggle(a)} className="glass px-2.5 py-1 text-xs">{a.active ? "Pause" : "Resume"}</button>
                <Link href={`/dashboard/builder?id=${a.id}`} aria-label="Edit automation" className="glass p-1.5"><Pencil size={14} /></Link>
                <button onClick={() => del(a)} aria-label="Delete automation" className="glass p-1.5 text-red-500"><Trash2 size={14} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <h2 className="font-semibold mt-8 mb-3">Recent activity</h2>
      <div className="glass divide-y" style={{ borderColor: "var(--line)" }}>
        {!s && [0, 1, 2].map(i => <div key={i} className="skel h-12 m-3" />)}
        {s?.feed.length === 0 && <p className="p-5 text-sm mut">No comments yet. Create an automation, then comment on your Reel from another account.</p>}
        {s?.feed.map(l => (
          <div key={l.id} className="p-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm" style={{ borderColor: "var(--line)" }}>
            <Thumb src={l.automations?.media_thumb_url} className="w-9 h-12 rounded-md shrink-0" />
            <b>@{l.username}</b><span className="flex-1 min-w-[8rem] truncate">{l.comment_text}</span>
            <span>Reply <Badge s={l.reply_status} /></span><span>DM <Badge s={l.dm_status} /></span>
            {l.error && <p className="w-full text-xs text-red-500">{l.error}</p>}
          </div>
        ))}
      </div>
      {node}
    </main>
  );
}

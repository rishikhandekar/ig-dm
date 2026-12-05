"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Preview from "@/components/Preview";
import Nav from "@/components/Nav";
import Thumb from "@/components/Thumb";
import { useToast } from "@/components/Toast";
type Media = { id: string; thumbnail_url?: string; media_url?: string; caption?: string; media_type: string };
const thumbOf = (m: Media) => m.thumbnail_url || (m.media_type !== "VIDEO" ? m.media_url : undefined);
export default function Builder() {
  const router = useRouter(), { show, node } = useToast();
  const [editId, setEditId] = useState<string | null>(null), [media, setMedia] = useState<Media[] | null>(null);
  const [sel, setSel] = useState<string | null>(null), [selThumb, setSelThumb] = useState<string | null>(null), [selCap, setSelCap] = useState<string | null>(null);
  const [mode, setMode] = useState("contains"), [tags, setTags] = useState<string[]>(["link"]), [tag, setTag] = useState(""), [replyOn, setReplyOn] = useState(true);
  const [replies, setReplies] = useState("Check your DM! 🚀\nSent it to your inbox! ✨"), [dm, setDm] = useState("Here's the link you asked for 👇");
  const [link, setLink] = useState(""), [btn, setBtn] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => {
    fetch("/api/media").then(r => r.json()).then(j => setMedia(j.data ?? [])).catch(() => setMedia([]));
    const id = new URLSearchParams(window.location.search).get("id"); if (!id) return;
    setEditId(id);
    fetch(`/api/automations/${id}`).then(r => r.ok ? r.json() : Promise.reject()).then(a => {
      setSel(a.media_id); setSelThumb(a.media_thumb_url); setSelCap(a.media_caption); setMode(a.match_mode); setTags(a.keywords); setReplyOn(a.reply_enabled);
      setReplies((a.reply_variations as string[]).join("\n")); setDm(a.dm_text); setLink(a.dm_link ?? ""); setBtn(a.dm_button_label ?? "");
    }).catch(() => show("Could not load that automation", true));
  }, [show]);
  const pick = (m: Media | null) => { setSel(m?.id ?? null); setSelThumb(m ? thumbOf(m) ?? null : null); setSelCap(m?.caption?.slice(0, 80) ?? null); };
  const addTag = () => { const t = tag.trim(); if (t && !tags.includes(t)) setTags([...tags, t]); setTag(""); };
  const list = replies.split("\n").map(s => s.trim()).filter(Boolean);
  async function save() {
    setBusy(true);
    const body = { media_id: sel, media_thumb_url: selThumb, media_caption: selCap, match_mode: mode, keywords: tags, reply_enabled: replyOn, reply_variations: list, dm_text: dm, dm_link: link, dm_button_label: btn, name: sel ? "Single Reel" : "Any post" };
    const r = await fetch(editId ? `/api/automations/${editId}` : "/api/automations", { method: editId ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (r.ok) { show(editId ? "Automation updated" : "Automation saved"); setTimeout(() => router.push("/dashboard"), 700); }
    else { show((await r.json().catch(() => ({}))).error || "Could not save", true); setBusy(false); }
  }
  return (
    <main className="max-w-6xl mx-auto px-5 py-8">
      <Nav><a href="/dashboard" className="text-sm underline px-2">Back to dashboard</a></Nav>
      <div className="grid lg:grid-cols-[1fr_380px] gap-8">
        <div className="space-y-6">
          <h1 className="text-2xl font-bold">{editId ? "Edit automation" : "New automation"}</h1>
          <section><h2 className="font-semibold mb-2">1. Choose a Reel or post</h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              <button onClick={() => pick(null)} className={`glass aspect-square text-sm ${sel === null ? "ring-2 ring-pink-500" : ""}`}>Any post</button>
              {!media && [0, 1, 2].map(i => <div key={i} className="skel aspect-square" />)}
              {sel && selThumb && !media?.some(m => m.id === sel) && <button className="aspect-square rounded-xl overflow-hidden ring-2 ring-pink-500"><Thumb src={selThumb} className="w-full h-full" /></button>}
              {media?.map(m => <button key={m.id} onClick={() => pick(m)} aria-label={m.caption || "Post"} className={`aspect-square rounded-xl overflow-hidden ${sel === m.id ? "ring-2 ring-pink-500" : ""}`}><Thumb src={thumbOf(m)} className="w-full h-full" /></button>)}
            </div>
            {media?.length === 0 && <p className="text-sm mut mt-2">No posts found. Reload after connecting an account that has Reels or posts.</p>}
          </section>
          <section className="space-y-2"><h2 className="font-semibold">2. Trigger</h2>
            <select className="inp" aria-label="Match mode" value={mode} onChange={e => setMode(e.target.value)}><option value="contains">Comment contains a keyword</option><option value="exact">Comment matches a keyword exactly</option><option value="any">Any comment</option></select>
            {mode !== "any" && <><div className="flex flex-wrap gap-2">{tags.map(t => <button key={t} onClick={() => setTags(tags.filter(x => x !== t))} className="grad text-white px-2.5 py-1 rounded-full text-sm">{t} ✕</button>)}</div>
              <input className="inp" placeholder="Type a keyword and press Enter" value={tag} onChange={e => setTag(e.target.value)} onKeyDown={e => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(); } }} /></>}</section>
          <section className="space-y-2"><h2 className="font-semibold flex items-center gap-3">3. Public reply <label className="text-sm font-normal"><input type="checkbox" checked={replyOn} onChange={e => setReplyOn(e.target.checked)} /> On</label></h2>
            {replyOn && <><textarea className="inp" rows={3} value={replies} onChange={e => setReplies(e.target.value)} aria-label="Reply variations, one per line" /><p className="text-xs mut">One reply per line. We pick one at random.</p></>}</section>
          <section className="space-y-2"><h2 className="font-semibold">4. Direct message</h2>
            <textarea className="inp" rows={3} value={dm} onChange={e => setDm(e.target.value)} aria-label="DM message" />
            <input className="inp" placeholder="Link (https://…)" value={link} onChange={e => setLink(e.target.value)} />
            <input className="inp" placeholder="Button label (optional, max 20 characters)" maxLength={20} value={btn} onChange={e => setBtn(e.target.value)} /></section>
          <button disabled={busy} onClick={save} className="grad text-white px-6 py-3 rounded-xl font-semibold disabled:opacity-60">{editId ? "Save changes" : "Save automation"}</button>
        </div>
        <aside className="lg:sticky lg:top-6 self-start"><Preview d={{ keywords: tags, sample: `${tags[0] || "link"} please`, reply: list[0] ?? "", replyOn, dm, link, button: btn }} /></aside>
      </div>
      {node}
    </main>
  );
}

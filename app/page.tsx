"use client";
import { useEffect, useState } from "react";
import Preview from "@/components/Preview";
import Nav from "@/components/Nav";
import { useToast } from "@/components/Toast";
import { Instagram, MessageCircle, Zap, ShieldCheck } from "lucide-react";
export default function Landing() {
  const [kw, setKw] = useState("link");
  const { show, node } = useToast();
  useEffect(() => { const e = new URLSearchParams(window.location.search).get("error"); if (e) show(e, true); }, [show]);
  const feats = [[MessageCircle, "Reply and DM in one step", "Every matching comment gets a public reply and a private message."], [Zap, "Varied replies", "Rotate several replies so your comments don't look automated."], [ShieldCheck, "Never twice", "Each comment is answered once, and your own comments are skipped."]] as const;
  return (
    <main className="max-w-5xl mx-auto px-5 py-8">
      <Nav><a href="/dashboard" className="text-sm underline px-2">Dashboard</a></Nav>
      <section className="grid md:grid-cols-2 gap-10 items-center mt-10">
        <div>
          <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight">Someone comments <span className="gtext">“{kw || "link"}”</span>. They get your link in their DMs.</h1>
          <p className="mt-4 mut max-w-md">Pick a Reel, choose the trigger word, write the reply. Try the keyword below.</p>
          <input aria-label="Trigger keyword" value={kw} onChange={e => setKw(e.target.value)} className="inp mt-5 max-w-xs" />
          <a href="/api/auth/instagram" className="grad text-white flex w-fit items-center gap-2 mt-5 px-5 py-3 rounded-xl font-semibold"><Instagram size={18} />Connect Instagram</a>
        </div>
        <Preview d={{ keywords: [kw], sample: `${kw || "link"} please!`, reply: "Check your DM! 🚀", replyOn: true, dm: "Here's the link you asked for 👇", link: "https://example.com", button: "Open link" }} />
      </section>
      <section className="grid sm:grid-cols-3 gap-4 mt-20">{feats.map(([I, t, s]) => <div key={t} className="glass p-5"><I className="mb-2 text-pink-500" /><h3 className="font-semibold">{t}</h3><p className="text-sm mut mt-1">{s}</p></div>)}</section>
      {node}
    </main>
  );
}

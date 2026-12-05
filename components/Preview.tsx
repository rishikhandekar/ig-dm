"use client";
import { motion, AnimatePresence } from "framer-motion";
export type Draft = { keywords: string[]; reply: string; dm: string; link: string; button: string; replyOn: boolean; sample: string };
export default function Preview({ d }: { d: Draft }) {
  const kw = d.keywords[0] || "link";
  return (
    <div className="grid grid-cols-2 gap-3 max-w-md mx-auto text-[13px]">
      <div className="glass p-3 space-y-2">
        <p className="font-semibold">Comments</p>
        <p><b>fan_account</b> {d.sample || kw}</p>
        <AnimatePresence>{d.replyOn && <motion.p key={d.reply} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="ml-4 pl-2 border-l-2 border-pink-500"><b>you</b> {d.reply || "Check your DM!"}</motion.p>}</AnimatePresence>
      </div>
      <div className="glass p-3 space-y-2">
        <p className="font-semibold">Direct message</p>
        <motion.div key={d.dm + d.link} initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} className="grad text-white rounded-2xl rounded-bl-sm p-2.5 whitespace-pre-wrap break-words">{d.dm || "Here's the link you asked for."}</motion.div>
        {d.link && <div className="glass px-2.5 py-2 text-center font-medium">{d.button || d.link}</div>}
      </div>
    </div>
  );
}

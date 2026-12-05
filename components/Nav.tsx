"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Moon, Sun } from "lucide-react";
export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const flip = () => { const n = !dark; setDark(n); document.documentElement.classList.toggle("dark", n); try { localStorage.setItem("theme", n ? "dark" : "light"); } catch {} };
  return <button onClick={flip} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} className="glass p-2 rounded-xl">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>;
}
export default function Nav({ children }: { children?: React.ReactNode }) {
  return <nav className="flex flex-wrap items-center justify-between gap-3 mb-8"><Link href="/" className="gtext text-xl font-extrabold">ReplyLoop</Link><div className="flex items-center gap-2">{children}<ThemeToggle /></div></nav>;
}

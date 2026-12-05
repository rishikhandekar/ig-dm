"use client";
import { useState } from "react";
export default function Thumb({ src, alt = "", className = "" }: { src?: string | null; alt?: string; className?: string }) {
  const [bad, setBad] = useState(false);
  if (!src || bad) return <div aria-hidden className={`grad opacity-80 ${className}`} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(true)} className={`object-cover ${className}`} />;
}

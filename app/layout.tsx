import "./globals.css";
import type { Metadata, Viewport } from "next";
export const metadata: Metadata = { title: "ReplyLoop · Comment-to-DM for Instagram", description: "Reply to comments and DM the link, automatically." };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };
const init = `try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: init }} /></head><body>{children}</body></html>;
}

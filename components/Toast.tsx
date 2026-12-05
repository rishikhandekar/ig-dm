"use client";
import { useCallback, useState } from "react";
export function useToast() {
  const [t, setT] = useState<{ m: string; err: boolean } | null>(null);
  const show = useCallback((m: string, err = false) => { setT({ m, err }); setTimeout(() => setT(null), 3200); }, []);
  const node = t ? <div role="status" className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl text-sm text-white shadow-lg ${t.err ? "bg-red-600" : "bg-emerald-600"}`}>{t.m}</div> : null;
  return { show, node };
}

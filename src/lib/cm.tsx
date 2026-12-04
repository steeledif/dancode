"use client";
// CM's store (this browser only, until accounts arrive; SQL Supabase/2-cm.sql is the real one). Data and rules: cm-data.ts.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { FrameId } from "./reading";
import { SAMPLES, type Post, type Reading, type ReportReason, type Tally } from "./cm-data";
export * from "./cm-data";

type Saved = {
  posts: Post[]; readings: Record<string, Reading>; reports: Record<string, ReportReason>; name: string;
  dose: Partial<Record<FrameId, number>>; day: string; taken: Tally; seen: string[];
};
const KEY = "cm-v1";
const today = () => new Date().toISOString().slice(0, 10);
const START: Saved = { posts: [], readings: {}, reports: {}, name: "", dose: { advert: 3 }, day: "", taken: {}, seen: [] };

/* ---------- The store (this browser only, until accounts) ---------- */

type Ctx = Saved & {
  ready: boolean;
  all: Post[];
  addPost: (p: Omit<Post, "id" | "at" | "by" | "mine">) => string;
  relabel: (id: string, to: FrameId) => void;
  removePost: (id: string) => void;
  read: (id: string, r: Omit<Reading, "at">) => void;
  unread: (id: string) => void;
  report: (id: string, reason: ReportReason) => void;
  setDose: (f: FrameId, n: number | null) => void;
  setName: (n: string) => void;
  takeIn: (p: Post) => void;
  left: (f: FrameId) => number | null;
};
const CmCtx = createContext<Ctx | null>(null);

export function CmProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<Saved>(START);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const r = localStorage.getItem(KEY); if (r) setS({ ...START, ...JSON.parse(r) }); } catch { /* fine */ }
    setReady(true);
  }, []);
  const update = useCallback((f: (x: Saved) => Saved) => setS((x) => {
    let n = f(x);
    if (n.day !== today()) n = { ...n, day: today(), taken: {}, seen: [] };
    try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* fine */ }
    return n;
  }), []);
  const fresh = s.day === today();
  const value = useMemo<Ctx>(() => ({
    ...s, ready, taken: fresh ? s.taken : {}, seen: fresh ? s.seen : [],
    all: [...s.posts, ...SAMPLES].sort((a, b) => b.at.localeCompare(a.at)),
    addPost: (p) => { const id = `m-${Date.now().toString(36)}`; update((x) => ({ ...x, posts: [{ ...p, id, at: new Date().toISOString(), by: x.name.trim() || "you", mine: true }, ...x.posts] })); return id; },
    relabel: (id, to) => update((x) => ({ ...x, posts: x.posts.map((p) => p.id === id && p.frame !== to ? { ...p, frame: to, relabels: [...(p.relabels ?? []), { from: p.frame, to, at: new Date().toISOString() }] } : p) })),
    removePost: (id) => update((x) => ({ ...x, posts: x.posts.filter((p) => p.id !== id) })),
    read: (id, r) => update((x) => ({ ...x, readings: { ...x.readings, [id]: { ...r, at: new Date().toISOString() } } })),
    unread: (id) => update((x) => { const r = { ...x.readings }; delete r[id]; return { ...x, readings: r }; }),
    report: (id, reason) => update((x) => ({ ...x, reports: { ...x.reports, [id]: reason } })),
    setDose: (f, n) => update((x) => { const dd = { ...x.dose }; if (n === null) delete dd[f]; else dd[f] = n; return { ...x, dose: dd }; }),
    setName: (n) => update((x) => ({ ...x, name: n.slice(0, 40), posts: x.posts.map((p) => ({ ...p, by: n.trim() || "you" })) })),
    takeIn: (p) => update((x) => {
      const base = x.day === today() ? x : { ...x, day: today(), taken: {}, seen: [] };
      if (base.seen.includes(p.id) || p.mine) return base;
      return { ...base, seen: [...base.seen, p.id], taken: { ...base.taken, [p.frame]: (base.taken[p.frame] ?? 0) + 1 } };
    }),
    left: (f) => { const cap = s.dose[f]; return cap === undefined ? null : Math.max(0, cap - ((fresh ? s.taken : {})[f] ?? 0)); },
  }), [s, ready, fresh, update]);
  return <CmCtx.Provider value={value}>{children}</CmCtx.Provider>;
}
export function useCm() { const c = useContext(CmCtx); if (!c) throw new Error("useCm outside CmProvider"); return c; }

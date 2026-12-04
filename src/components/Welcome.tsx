"use client";
// A 60-second welcome for first visits (owner, 4 Dec 2026): five short steps, skippable, shown once per browser.
// Calm, not pushy. It can be opened again from the footer ("How Best in Class works").
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Mark } from "./Logo";
import { PillarGlyph, btn } from "./ui";
import { PILLARS } from "@/lib/content";

const KEY = "bic-welcomed";
export const openWelcome = () => window.dispatchEvent(new Event("bic-welcome"));

const STEPS: { title: string; body: React.ReactNode }[] = [
  { title: "Welcome to Best in Class", body: <>A free living library and thinking studio: a <em>civil medium</em>. No feeds, no likes, no counts. You read, watch, think and make something of it. Here is how it works, in under a minute.</> },
  { title: "Six pillars, one question", body: <>Everything sits in one of six pillars. Each issue follows one question across several of them, chapter by chapter, over a few weeks.
    <span className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">{PILLARS.map((p) => <span key={p.id} className="flex items-center gap-1.5" style={{ color: p.colour }}><PillarGlyph id={p.id} />{p.short}</span>)}</span></> },
  { title: "Start with the Doorway", body: <>Every lecture opens with a 3-minute Doorway: the best few minutes, to see if it’s for you. If it is, the full lecture carries on from there. Nothing plays until you press play.</> },
  { title: "Make something in My Studio", body: <>My Studio is your private commonplace book. Write, sketch, record a voice note or a poem about what you watched, and cite passages that stay with you. Only you see it unless you choose to share.</> },
  { title: "Voice is earned", body: <>You begin in private. After real work across a few pillars, you can share in The Commons and write letters. Experts can teach, and later teach live. Reach follows effort and care, not volume.</> },
];

export default function Welcome() {
  const path = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const show = () => { setI(0); setOpen(true); };
    window.addEventListener("bic-welcome", show);
    let seen = true;
    try { if (window.self !== window.top) return () => window.removeEventListener("bic-welcome", show); } catch { /* fine */ } // not inside the phone preview
    try { seen = !!localStorage.getItem(KEY); } catch { /* storage blocked: don't nag */ }
    if (!seen && !/^\/(bench|privacy|terms)/.test(path)) { const t = window.setTimeout(show, 900); return () => { window.clearTimeout(t); window.removeEventListener("bic-welcome", show); }; }
    return () => window.removeEventListener("bic-welcome", show);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (open) box.current?.querySelector<HTMLElement>("button")?.focus(); }, [open, i]);
  const close = () => { setOpen(false); try { localStorage.setItem(KEY, new Date().toISOString()); } catch { /* fine */ } };
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") setI((x) => Math.min(STEPS.length - 1, x + 1)); if (e.key === "ArrowLeft") setI((x) => Math.max(0, x - 1)); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [open]);
  if (!open) return null;
  const s = STEPS[i], last = i === STEPS.length - 1;
  return (
    <div className="fixed inset-0 z-[55] flex items-end justify-center bg-ink/30 p-3 sm:items-center sm:p-6">
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby="welcome-h" className="w-full max-w-[520px] border border-line bg-paper p-6 shadow-2xl sm:p-8">
        <div className="mb-5 flex items-center justify-between">
          <Mark size={30} />
          <button type="button" onClick={close} className="min-h-10 px-2 text-sm text-muted underline underline-offset-4 hover:text-ink">Skip</button>
        </div>
        <h2 id="welcome-h" className="mb-3 font-serif text-[28px] font-normal leading-tight">{s.title}</h2>
        <div className="min-h-[7.5rem] font-serif text-[18px] leading-relaxed text-ink2">{s.body}</div>
        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="flex gap-1.5" aria-label={`Step ${i + 1} of ${STEPS.length}`}>
            {STEPS.map((_, k) => <span key={k} className={`h-1.5 rounded-full ${k === i ? "w-6 bg-green" : "w-1.5 bg-line"}`} />)}
          </div>
          <div className="flex gap-2">
            {i > 0 && <button type="button" className={btn.outline} onClick={() => setI(i - 1)}>Back</button>}
            {last ? <Link href="/" onClick={close} className={btn.primary}>Begin</Link> : <button type="button" className={btn.primary} onClick={() => setI(i + 1)}>Next</button>}
          </div>
        </div>
        {last && <p className="mt-4 text-xs text-muted">Read more in our <Link href="/standard" onClick={close} className="underline underline-offset-4">Civil Standards</Link> or on the <Link href="/join" onClick={close} className="underline underline-offset-4">Join page</Link>.</p>}
      </div>
    </div>
  );
}

export function WelcomeLink({ className = "" }: { className?: string }) {
  return <button type="button" className={className} onClick={openWelcome}>How Best in Class works</button>;
}

"use client";
import { usePathname } from "next/navigation";
// My Studio as a pop-up you can open from anywhere (owner, 29 Nov 2026): a button fixed to the corner of every page,
// and the header's My Studio button. Slides in from the right on computers, up from the bottom on phones.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useStudio } from "@/lib/studio";
import Composer from "./Composer";
import NotesBrowser from "./NotesBrowser";

export function StudioButton() {
  const { open, openStudio, draft } = useStudio();
  const started = !!(draft.text || draft.poem || draft.sketch || draft.caption);
  const path = usePathname() || "";
  // Not over the Frame Lab and Sorting Room: their answer buttons sit at the foot of the screen.
  if (open || path.startsWith("/lab") || path.startsWith("/sorting-room") || path.startsWith("/reading/sorting")) return null;
  return (
    <button type="button" onClick={openStudio}
      className="print:hidden fixed bottom-5 right-5 z-40 flex min-h-12 items-center gap-2 rounded-full border border-ink bg-paper px-5 text-sm font-medium text-ink shadow-[0_10px_30px_-12px_rgba(24,24,27,0.45)] hover:bg-ink hover:text-paper">
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M3 2.5h8.5L13 4v9.5H3z" /><path d="M5.5 6h5M5.5 8.5h5M5.5 11h3" /></svg>
      My Studio
      {started && <span className="h-2 w-2 rounded-full bg-sienna" aria-label="(an unfinished note)" />}
    </button>
  );
}

export default function StudioDrawer() {
  const { open, setOpen, here, checks, classmate } = useStudio();
  const [tab, setTab] = useState<"new" | "notes">("new");
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    setTimeout(() => panel.current?.querySelector<HTMLElement>("button, select, textarea, input")?.focus(), 50);
    return () => window.removeEventListener("keydown", esc);
  }, [open, setOpen]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-ink/30" onClick={() => setOpen(false)} aria-hidden="true" />
      <div ref={panel} role="dialog" aria-modal="true" aria-label="My Studio"
        className="absolute inset-x-0 bottom-0 flex h-[90vh] flex-col border-t border-line bg-sheet shadow-2xl md:inset-y-0 md:left-auto md:right-0 md:h-full md:w-[480px] md:border-l md:border-t-0">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <div>
            <div className="font-serif text-2xl">My Studio</div>
            <div className="text-xs text-muted">{here ? `You’re on “${here.title}”` : "Private · only you can see this"}</div>
          </div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close My Studio" className="flex h-11 w-11 items-center justify-center text-2xl text-muted hover:text-ink">✕</button>
        </div>
        <div className="flex gap-6 border-b border-line px-5" role="tablist" aria-label="My Studio">
          {([["new", "New note"], ["notes", "My notes"]] as const).map(([k, l]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
              className={`-mb-px border-b-2 py-3 text-sm font-medium ${tab === k ? "border-green text-green" : "border-transparent text-muted hover:text-ink"}`}>{l}</button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {tab === "new" ? <Composer /> : <NotesBrowser compact />}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 text-[13px]">
          <span className="text-muted">{classmate ? "You can share notes in The Commons." : checks.map((c) => c.label).join(" · ")}</span>
          <Link href="/studio" onClick={() => setOpen(false)} className="text-green hover:text-ink">Open my whole Studio →</Link>
        </div>
      </div>
    </div>
  );
}

"use client";
// My Studio open beside a work or class: the same writing panel as the pop-up, linked to this page.
import { done } from "@/lib/content";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { PillarId } from "@/lib/content";
import { useHere, useStudio } from "@/lib/studio";
import Composer from "./Composer";
import { clock } from "./Player";

export default function DockedStudio({ itemId, title, pillar, t, mark, focus }: {
  itemId: string; title: string; pillar: PillarId; t: number; mark: number; focus: number;
}) {
  const { notes, focusTick, setOpen } = useStudio();
  useHere({ id: itemId, title, pillar, docked: true });
  const box = useRef<HTMLElement>(null);
  useEffect(() => { if (focusTick) box.current?.scrollIntoView({ block: "start", behavior: "smooth" }); }, [focusTick]);
  const mine = notes.filter((n) => n.workId === itemId).slice(0, 3);
  return (
    <aside ref={box} aria-label="My Studio" className="flex min-w-0 scroll-mt-24 flex-col gap-5 border border-line bg-sheet p-5 shadow-[0_18px_40px_-28px_rgba(24,24,27,0.25)] sm:p-7 lg:sticky lg:top-24">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-serif text-[26px] font-normal">My Studio</h2>
        <span className="text-xs tabular-nums text-muted">at {clock(t)}</span>
      </div>
      <Composer t={t} mark={mark} focus={focus + focusTick} fixedLink={itemId} />
      <div className="border-t border-line pt-4">
        <div className="mb-2.5 flex items-baseline justify-between">
          <span className="kicker">Your notes on this</span>
          <button type="button" onClick={() => setOpen(true)} className="text-xs text-green hover:text-ink">All my notes →</button>
        </div>
        {mine.length === 0 && <p className="text-[13px] text-muted">Nothing yet. Notes stay private unless you choose to share them.</p>}
        {mine.map((n) => (
          <Link key={n.id} href={`/studio?note=${encodeURIComponent(n.id)}`} className="group flex min-h-11 items-baseline gap-3 border-b border-line2 py-2.5 hover:bg-hover">
            <span className="min-w-[72px] text-[11px] font-semibold text-green">{done(n.format)}</span>
            <span className="flex-1 truncate font-serif text-[15px] group-hover:underline group-hover:underline-offset-4">{n.title}</span>
            <span className="text-[11px] text-muted">{n.stamp ?? ""} →</span>
          </Link>
        ))}
      </div>
    </aside>
  );
}

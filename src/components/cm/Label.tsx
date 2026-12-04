"use client";
// The label on every CM post (plan §4.4): pinned while the post is on screen, like a rating plate, never a warning you
// click past. Frame, who it's for, who paid, the creator's label record and any relabelling.
import Link from "next/link";
import { AUDIENCES, SHELF, recordFor, shelfName, useCm, type Post } from "@/lib/cm";
import { frameOf, type FrameId } from "@/lib/reading";

export function ShelfDot({ f, size = 10 }: { f: FrameId; size?: number }) {
  return <span aria-hidden="true" className="inline-block shrink-0 rounded-[2px]" style={{ width: size, height: size, background: SHELF[f].colour }} />;
}

export default function PostLabel({ p, pinned = true }: { p: Post; pinned?: boolean }) {
  const cm = useCm();
  const f = frameOf(p.frame), s = SHELF[p.frame];
  const rec = recordFor(p.by, cm.all, cm.readings);
  return (
    <div className={`${pinned ? "sticky top-14 z-20" : ""} flex flex-wrap items-center gap-x-3 gap-y-1 border-b px-4 py-2 text-[12.5px]`}
      style={{ background: s.tint, borderColor: s.colour + "55" }} data-testid="cm-label" data-frame={p.frame}>
      <Link href={`/cm/how#frame-${p.frame}`} className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.12em] hover:underline" style={{ color: s.colour }}
        title={`Made as ${f.name}. Where it’s meant to land: ${f.lands} Take it as: ${f.takeAs}`}>
        <ShelfDot f={p.frame} /> Made as {f.name}
      </Link>
      <span className="text-ink2">{AUDIENCES.find((a) => a.id === p.audience)!.name}</span>
      {p.paidBy && <span className="font-medium text-ink" data-testid="cm-paid">Paid for by {p.paidBy}</span>}
      <span className="text-ink2" title="Of all readings of this creator’s posts, how many took them as labelled." data-testid="cm-record">
        {rec.pct === null ? "No readings yet" : `Label match ${rec.pct}%`}
      </span>
      {!!p.relabels?.length && <span className="text-sienna" data-testid="cm-relabelled">Relabelled from {shelfName(p.relabels[0].from)}{p.relabels.length > 1 ? ` (${p.relabels.length} times)` : ""}</span>}
      <span className="ml-auto hidden text-muted sm:inline">Take it as: {f.takeAs.replace(/\.$/, "")}</span>
    </div>
  );
}

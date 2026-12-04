"use client";
// The label on a CM post (plan §4.4): pinned under the top bar while the post is open, so it stays in view the whole
// time it is being read or watched. Frame, who it's for, who paid, the maker's label record and any relabelling.
import Link from "next/link";
import { AUDIENCES, SHELF, recordFor, shelfName, useCm, type Post } from "@/lib/cm";
import { frameOf, type FrameId } from "@/lib/reading";

export function ShelfDot({ f, size = 10 }: { f: FrameId; size?: number }) {
  return <span aria-hidden="true" className="inline-block shrink-0 rounded-full" style={{ width: size, height: size, background: SHELF[f].colour }} />;
}

export default function PostLabel({ p }: { p: Post }) {
  const cm = useCm();
  const f = frameOf(p.frame), s = SHELF[p.frame];
  const rec = recordFor(p.by, cm.all, cm.readings);
  return (
    <div className="sticky top-14 z-30 -mx-3 bg-white px-3 py-2 sm:mx-0 sm:px-0" data-testid="cm-label" data-frame={p.frame}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border px-3 py-2 text-[13px]" style={{ background: s.tint, borderColor: s.colour + "66" }}>
        <Link href={`/cm/how#frame-${p.frame}`} className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-bold uppercase tracking-[0.06em] text-white" style={{ background: s.colour }} title="What this frame means">Made as {f.name}</Link>
        <span>{AUDIENCES.find((a) => a.id === p.audience)!.name}</span>
        {p.paidBy && <span className="font-medium" data-testid="cm-paid">Paid for by {p.paidBy}</span>}
        <span data-testid="cm-record" title="Of all readings of this maker’s posts, how many took them as labelled.">{rec.pct === null ? "No readings yet" : `${rec.pct}% label match`}</span>
        {!!p.relabels?.length && <span className="font-medium text-[#b45309]" data-testid="cm-relabelled">Relabelled from {shelfName(p.relabels[0].from)}{p.relabels.length > 1 ? ` (${p.relabels.length} times)` : ""}</span>}
        <span className="basis-full text-[12.5px] text-[#3f3f3f] sm:ml-auto sm:basis-auto">Take it as: {f.takeAs.replace(/\.$/, "").toLowerCase()}</span>
      </div>
    </div>
  );
}

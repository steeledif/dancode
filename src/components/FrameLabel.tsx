"use client";
// The frame a work was made in (owner, 4 Dec 2026): Play, Story, Satire, Opinion, Persuasion, Advert, Instruction or
// Fact, set by the editor on the Bench. On a work's page it links to what that frame means on How to read anything.
import Link from "next/link";
import { useBench } from "@/lib/bench";
import { frameOf } from "@/lib/reading";

export default function FrameLabel({ id, link = false }: { id: string; link?: boolean }) {
  const f = frameOf(useBench().frameFor(id));
  const cls = "inline-flex items-center gap-1 rounded-full border border-green px-2.5 py-0.5 text-xs font-medium text-green";
  return link
    ? <Link href={`/reading#frame-${f.id}`} className={`${cls} hover:bg-wash`} title={`Made as ${f.name}. ${f.takeAs} See what this means.`} data-testid="frame-label">Made as: {f.name}</Link>
    : <span className={cls} title={`Made as ${f.name}: ${f.takeAs}`} data-testid="frame-label">{f.name}</span>;
}

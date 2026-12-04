"use client";
// The shelves (plan §5): sorted by frame, never by an engagement score. Newest first within each shelf. The dose dial
// folds a shelf away once today's dose is taken in, and says so.
import Link from "next/link";
import { useState } from "react";
import PostCard from "@/components/cm/PostCard";
import { ShelfDot } from "@/components/cm/Label";
import { CM, SHELF, useCm } from "@/lib/cm";
import { FRAMES, type FrameId } from "@/lib/reading";

export default function Shelves() {
  const cm = useCm();
  const [only, setOnly] = useState<FrameId | null>(null);
  const [anyway, setAnyway] = useState<FrameId[]>([]);
  const shown = FRAMES.filter((f) => !only || only === f.id);
  return (
    <main className="mx-auto max-w-[1100px] px-4 pb-10 pt-10 sm:px-8">
      <section className="mb-8 max-w-[760px]">
        <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-muted">CM · Civic Media</p>
        <h1 className="font-serif text-[clamp(38px,6vw,62px)] leading-[1.02] tracking-[-0.02em]">Value everything,<br />we sort everything.</h1>
        <p className="mt-4 font-serif text-[19px] text-ink2">Post anything legal, from jokes to facts. Label what you made, and own how it travels. Read anything, and say how you took it. Nothing is ranked by attention: every post sits on its shelf.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/cm/post" className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm font-medium text-paper hover:bg-ink2" data-testid="cm-start-post">Post something</Link>
          <Link href="/cm/how" className="inline-flex min-h-11 items-center rounded-full border border-ink px-5 text-sm font-medium hover:bg-hover">How CM works</Link>
        </div>
      </section>

      <nav aria-label="Shelves" className="sticky top-14 z-20 -mx-4 mb-6 flex gap-1.5 overflow-x-auto border-b border-line bg-paper/95 px-4 py-2.5 backdrop-blur sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" data-testid="cm-shelf-bar">
        <button type="button" aria-pressed={!only} onClick={() => setOnly(null)} className={`min-h-9 shrink-0 rounded-full border px-3.5 text-[13px] ${!only ? "border-ink bg-ink text-paper" : "border-chip hover:border-ink"}`} data-testid="cm-shelf-all">All shelves</button>
        {FRAMES.map((f) => {
          const n = cm.all.filter((p) => p.frame === f.id).length, left = cm.left(f.id);
          return (
            <button key={f.id} type="button" aria-pressed={only === f.id} onClick={() => setOnly(only === f.id ? null : f.id)} data-testid={`cm-shelf-${f.id}`}
              className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] ${only === f.id ? "text-paper" : "border-chip hover:border-ink"}`}
              style={only === f.id ? { background: SHELF[f.id].colour, borderColor: SHELF[f.id].colour } : undefined}>
              {only !== f.id && <ShelfDot f={f.id} size={9} />}{f.name} <span className="opacity-70">{n}</span>
              {left !== null && <span className={`rounded-full px-1.5 text-[11px] ${only === f.id ? "bg-white/25" : "bg-hover"}`} title="Left of today’s dose">{left} left</span>}
            </button>
          );
        })}
      </nav>

      <div className="flex flex-col gap-12">
        {shown.map((f) => {
          const posts = cm.all.filter((p) => p.frame === f.id);
          const left = cm.left(f.id);
          const full = left === 0 && !anyway.includes(f.id);
          const visible = full ? posts.filter((p) => cm.seen.includes(p.id) || p.mine) : posts;
          return (
            <section key={f.id} id={`shelf-${f.id}`} aria-labelledby={`h-${f.id}`} className="scroll-mt-32" data-testid={`cm-shelf-section-${f.id}`}>
              <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t-4 pt-3" style={{ borderColor: SHELF[f.id].colour }}>
                <h2 id={`h-${f.id}`} className="font-serif text-[28px]" style={{ color: SHELF[f.id].colour }}>{f.name}</h2>
                <span className="text-[14px] text-ink2">{f.what} Meant to land in: {f.lands.replace(/\.$/, "").toLowerCase()}.</span>
              </div>
              {posts.length === 0 ? <p className="text-[14px] text-muted">Nothing on this shelf yet. <Link href={`/cm/post?frame=${f.id}`} className="underline underline-offset-4">Be the first</Link>.</p> : (
                <div className="grid gap-4 md:grid-cols-2">
                  {visible.map((p) => <PostCard key={p.id} p={p} />)}
                </div>
              )}
              {full && posts.length > visible.length && (
                <div className="mt-4 flex flex-wrap items-center gap-3 border border-dashed border-chip px-4 py-3 text-[14px]" data-testid={`cm-dose-full-${f.id}`}>
                  <span>You’ve taken in today’s dose of {f.name} ({cm.dose[f.id]}). {posts.length - visible.length} more {posts.length - visible.length === 1 ? "post is" : "posts are"} folded away.</span>
                  <button type="button" className="underline underline-offset-4" onClick={() => setAnyway([...anyway, f.id])} data-testid={`cm-dose-anyway-${f.id}`}>Show them anyway</button>
                  <Link href="/cm/you#dose" className="text-muted underline underline-offset-4">Change my dose</Link>
                </div>
              )}
            </section>
          );
        })}
      </div>
      <p className="mt-12 text-[13px] text-muted">{CM.long} Sorted by shelf and time only. No likes, follower counts, view counts or trending.</p>
    </main>
  );
}

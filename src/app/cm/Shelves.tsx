"use client";
// CM's home (owner: "similar-ish to YouTube, with our own twist"). Topic chips along the top, welcoming every part of
// life. Then one row per shelf, sorted by frame and time only, never by attention. ?shelf= shows one shelf, ?q= searches.
// The dose dial folds a shelf away once today's dose is taken in, and says so.
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import PostCard from "@/components/cm/PostCard";
import { SHELF, TOPICS, useCm, type Post, type TopicId } from "@/lib/cm";
import { FRAMES, frameOf, type FrameId } from "@/lib/reading";

const chip = (on: boolean) => `h-8 shrink-0 whitespace-nowrap rounded-lg px-3 text-[14px] font-medium ${on ? "bg-[#0f0f0f] text-white" : "bg-[#f2f2f2] hover:bg-[#e5e5e5]"}`;

export default function Shelves() {
  const cm = useCm();
  const sp = useSearchParams();
  const shelf = sp.get("shelf") as FrameId | null, q = sp.get("q")?.toLowerCase().trim() ?? "";
  const [topic, setTopic] = useState<TopicId | null>(null);
  const [anyway, setAnyway] = useState<FrameId[]>([]);
  const posts = cm.all.filter((p) => (!topic || p.topic === topic) && (!q || `${p.title} ${p.body} ${p.by} ${p.thumb ?? ""}`.toLowerCase().includes(q)));
  const dose = (f: FrameId, list: Post[]) => {
    const full = cm.left(f) === 0 && !anyway.includes(f);
    const shown = full ? list.filter((p) => cm.seen.includes(p.id) || p.mine) : list;
    return { shown, hidden: list.length - shown.length, full };
  };
  const Folded = ({ f, n }: { f: FrameId; n: number }) => (
    <div className="flex flex-wrap items-center gap-3 rounded-xl bg-[#f2f2f2] px-4 py-3 text-[14px]" data-testid={`cm-dose-full-${f}`}>
      <span>You’ve had today’s dose of {frameOf(f).name} ({cm.dose[f]}). {n} more folded away.</span>
      <button type="button" className="font-medium text-[#065fd4]" onClick={() => setAnyway([...anyway, f])} data-testid={`cm-dose-anyway-${f}`}>Show anyway</button>
      <Link href="/cm/you#dose" className="text-[#606060] underline">Change my dose</Link>
    </div>
  );
  return (
    <main className="px-3 sm:px-6">
      <div className="sticky top-14 z-30 -mx-3 flex gap-3 overflow-x-auto bg-white/95 px-3 py-3 backdrop-blur sm:-mx-6 sm:px-6" data-testid="cm-chips">
        <button type="button" aria-pressed={!topic} className={chip(!topic)} onClick={() => setTopic(null)} data-testid="cm-chip-all">All</button>
        {TOPICS.map((t) => <button key={t.id} type="button" aria-pressed={topic === t.id} className={chip(topic === t.id)} onClick={() => setTopic(topic === t.id ? null : t.id)} data-testid={`cm-chip-${t.id}`}>{t.emoji} {t.name}</button>)}
      </div>

      {!shelf && !q && !topic && (
        <section className="mb-8 mt-3 overflow-hidden rounded-2xl p-6 text-white sm:p-9" style={{ background: "linear-gradient(120deg,#7C3AED 0%,#DB2777 45%,#F59E0B 100%)" }} data-testid="cm-hero">
          <p className="text-[13px] font-medium uppercase tracking-[0.14em] opacity-85">Welcome to CM</p>
          <h1 className="mt-2 text-[clamp(30px,5vw,52px)] font-black leading-[1.02] tracking-[-0.03em]">Value everything,<br />we sort everything.</h1>
          <p className="mt-3 max-w-[620px] text-[16px] opacity-95">Jokes, music, recipes, rants, stories, games, news: post it all. Just say what you made, so everyone knows how to take it. Every post sits on its shelf, newest first. No likes, no trending, no rabbit holes.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/cm/post" className="inline-flex h-10 items-center rounded-full bg-white px-5 text-[14px] font-medium text-[#0f0f0f]" data-testid="cm-start-post">Post something</Link>
            <Link href="/cm/how" className="inline-flex h-10 items-center rounded-full border-2 border-white px-5 text-[14px] font-medium text-white hover:bg-white/15">How CM works</Link>
          </div>
        </section>
      )}

      {q || shelf ? (
        <section className="mt-3">
          <h1 className="mb-1 text-[24px] font-bold" style={shelf ? { color: SHELF[shelf].colour } : undefined}>{q ? `Results for “${sp.get("q")}”` : `${frameOf(shelf!).name} shelf`}</h1>
          {shelf && !q && <p className="mb-5 max-w-[720px] text-[14px] text-[#606060]">{frameOf(shelf).what} Meant to land in: {frameOf(shelf).lands.toLowerCase()} Take it as: {frameOf(shelf).takeAs.toLowerCase()}</p>}
          {(() => {
            const list = posts.filter((p) => !shelf || p.frame === shelf);
            if (!list.length) return <p className="mt-4 text-[15px] text-[#606060]">Nothing here yet. <Link href={`/cm/post${shelf ? `?frame=${shelf}` : ""}`} className="font-medium text-[#065fd4]">Post the first one</Link>.</p>;
            const d = shelf ? dose(shelf, list) : { shown: list, hidden: 0, full: false };
            return <>
              <div className="mt-4 grid gap-x-4 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">{d.shown.map((p) => <PostCard key={p.id} p={p} />)}</div>
              {d.hidden > 0 && shelf && <div className="mt-6"><Folded f={shelf} n={d.hidden} /></div>}
            </>;
          })()}
        </section>
      ) : (
        <div className="flex flex-col gap-10 pb-4">
          {FRAMES.map((f) => {
            const list = posts.filter((p) => p.frame === f.id);
            if (!list.length) return null;
            const d = dose(f.id, list);
            return (
              <section key={f.id} aria-labelledby={`h-${f.id}`} data-testid={`cm-shelf-section-${f.id}`}>
                <div className="mb-3 flex items-end gap-3">
                  <span aria-hidden="true" className="h-8 w-1.5 shrink-0 rounded-full" style={{ background: SHELF[f.id].colour }} />
                  <div className="min-w-0">
                    <h2 id={`h-${f.id}`} className="text-[20px] font-bold leading-tight">{f.name}</h2>
                    <p className="truncate text-[13px] text-[#606060]">{f.lands.replace(/\.$/, "")} · take it as {f.takeAs.toLowerCase().replace(/\.$/, "")}</p>
                  </div>
                  <Link href={`/cm?shelf=${f.id}`} className="ml-auto shrink-0 rounded-full px-3 py-1.5 text-[14px] font-medium text-[#065fd4] hover:bg-[#def1ff]" data-testid={`cm-shelf-${f.id}`}>See all {list.length}</Link>
                </div>
                <div className="-mx-3 flex snap-x gap-3 overflow-x-auto px-3 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-4 sm:gap-y-8 sm:overflow-visible sm:px-0 lg:grid-cols-3 2xl:grid-cols-4">
                  {d.shown.slice(0, 4).map((p) => <div key={p.id} className="w-[82%] shrink-0 snap-start sm:w-auto"><PostCard p={p} /></div>)}
                </div>
                {d.hidden > 0 && <div className="mt-4"><Folded f={f.id} n={d.hidden} /></div>}
              </section>
            );
          })}
          {posts.length === 0 && <p className="text-[15px] text-[#606060]">Nothing in this topic yet. <Link href="/cm/post" className="font-medium text-[#065fd4]">Be the first</Link>.</p>}
        </div>
      )}
    </main>
  );
}

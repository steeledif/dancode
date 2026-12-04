"use client";
// A Fellow's classes on their own page: live now and booked, published classes (played right here), and coming soon.
import Link from "next/link";
import { useEffect, useState } from "react";
import Player, { type Mode } from "@/components/Player";
import { EvidenceMark, Kicker, PillarGlyph, PillarLabel, SectionBar, btn, tint } from "@/components/ui";
import { useBench } from "@/lib/bench";
import { LIVE_NOW, MEMBERS, SCHEDULE, fullDate, pillarOf, type ClassItem } from "@/lib/content";
import { useStudio } from "@/lib/studio";

export function useMemberClasses(memberId: string) {
  const bench = useBench();
  const name = MEMBERS.find((m) => m.id === memberId)?.name ?? "";
  const series = bench.allSeries.filter((s) => s.fellow === memberId);
  const mine = bench.allClasses.filter((c) => series.some((s) => s.id === c.seriesId));
  return {
    series,
    published: mine.filter((c) => !c.comingSoon).sort((a, b) => a.date.localeCompare(b.date)),
    soon: mine.filter((c) => c.comingSoon).sort((a, b) => a.date.localeCompare(b.date)),
    liveNow: LIVE_NOW.hosts.some((h) => h.name === name),
    booked: SCHEDULE.filter((s) => s.host === name),
  };
}

export default function MemberClasses({ memberId, start }: { memberId: string; start?: string }) {
  const { series, published, soon, liveNow, booked } = useMemberClasses(memberId);
  const [sel, setSel] = useState(start && published.some((c) => c.id === start) ? start : published[0]?.id);
  const cur = published.find((c) => c.id === sel);
  const i = cur ? published.indexOf(cur) : -1;
  const seriesTitle = (c: ClassItem) => series.find((s) => s.id === c.seriesId)?.title ?? "";

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)]">
      <div className="flex flex-col gap-8">
        {(liveNow || booked.length > 0) && (
          <section>
            <SectionBar colour={pillarOf("history").colour} />
            <Kicker className="mb-1 border-b border-ink pb-2">Live</Kicker>
            {liveNow && (
              <Link href="/classroom" className="flex flex-col gap-1 border-b border-line px-4 py-4 hover:bg-hover">
                <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-green"><span className="pulse h-[7px] w-[7px] rounded-full bg-[#2d6a4f]" />On now · co-hosting</span>
                <span className="font-serif text-xl leading-tight">{LIVE_NOW.title}</span>
                <span className="text-[13px] text-green">Take a seat in the Classroom →</span>
              </Link>
            )}
            {booked.map((b) => (
              <div key={b.title} className="flex flex-col gap-1 border-b border-line px-4 py-4">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: pillarOf(b.pillar).colour }}><PillarGlyph id={b.pillar} />Booked · {b.when}</span>
                <span className="font-serif text-xl leading-tight">{b.title}</span>
                <span className="text-xs text-muted">Live class · {b.series}</span>
              </div>
            ))}
          </section>
        )}
        <section>
          <SectionBar colour={pillarOf("body").colour} />
          <Kicker className="mb-1 border-b border-ink pb-2">Classes · {published.length}</Kicker>
          {published.length === 0 && <p className="py-3 text-[13px] text-muted">No classes published yet.</p>}
          {published.map((c) => {
            const on = c.id === cur?.id, p = pillarOf(c.pillar);
            return (
              <button key={c.id} type="button" onClick={() => setSel(c.id)} aria-current={on ? "true" : undefined}
                className={`flex w-full flex-col gap-1 border-b border-l-2 border-b-line px-4 py-4 text-left hover:bg-[#f2f0ea] ${on ? "bg-sheet" : "border-l-transparent"}`}
                style={on ? { borderLeftColor: p.colour } : undefined}>
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: p.colour }}><PillarGlyph id={c.pillar} />{p.short} · {c.mins} min</span>
                <span className="font-serif text-xl leading-tight">{c.title}</span>
                <span className="text-xs text-muted">{seriesTitle(c)} · {fullDate(c.date)}</span>
              </button>
            );
          })}
        </section>
        {soon.length > 0 && (
          <section>
            <SectionBar colour={pillarOf("frontier").colour} />
            <Kicker className="mb-1 border-b border-ink pb-2">Coming soon · {soon.length}</Kicker>
            {soon.map((c) => (
              <div key={c.id} className="flex flex-col gap-1 border-b border-line px-4 py-4">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: pillarOf(c.pillar).colour }}><PillarGlyph id={c.pillar} />{pillarOf(c.pillar).short} · {fullDate(c.date)}</span>
                <span className="font-serif text-xl leading-tight">{c.title}</span>
                <span className="text-xs text-muted">{seriesTitle(c)}</span>
              </div>
            ))}
          </section>
        )}
      </div>
      {cur ? <ClassPanel key={cur.id} c={cur} prev={published[i - 1]} next={published[i + 1]} onGo={setSel} /> : <div />}
    </div>
  );
}

const DEFAULT_DOORWAY: [number, number] = [0, 180];

function ClassPanel({ c, prev, next, onGo }: { c: ClassItem; prev?: ClassItem; next?: ClassItem; onGo: (id: string) => void }) {
  const p = pillarOf(c.pillar);
  const doorway = c.doorway ?? DEFAULT_DOORWAY;
  const [mode, setMode] = useState<Mode>("intro");
  const [t, setT] = useState(doorway[0]);
  const [playing, setPlaying] = useState(false);
  const { setOpen } = useStudio();
  useEffect(() => {
    if (!playing) return;
    const end = mode === "intro" ? doorway[1] : c.mins * 60;
    const iv = window.setInterval(() => setT((x) => { const n = x + 0.25; if (n >= end) { setPlaying(false); return end; } return n; }), 250);
    return () => window.clearInterval(iv);
  }, [playing, mode, c.mins, doorway]);
  return (
    <article className="tint-bg flex min-w-0 flex-col gap-4 border border-line border-t-4 p-5 sm:p-7 lg:sticky lg:top-24" style={{ ...tint(p), borderTopColor: p.colour }}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <PillarLabel id={c.pillar} tag={c.tag} long />
        <span className="flex gap-2 text-xs">
          <button type="button" disabled={!prev} onClick={() => prev && onGo(prev.id)} className="min-h-9 border border-line bg-card px-3 disabled:opacity-40">‹ Previous</button>
          <button type="button" disabled={!next} onClick={() => next && onGo(next.id)} className="min-h-9 border border-line bg-card px-3 disabled:opacity-40">Next ›</button>
        </span>
      </div>
      <h2 className="font-serif text-[clamp(26px,3vw,34px)] font-normal leading-tight">{c.title}</h2>
      <EvidenceMark ev={c.ev} explain />
      <Player title={c.title} mins={c.mins} doorway={doorway} mode={mode} setMode={setMode} t={t} setT={setT}
        playing={playing} setPlaying={setPlaying} prompt={c.prompt} onWrite={() => setOpen(true)} onMark={() => setOpen(true)} fullLabel="Full Class"
        track={{ item: c.id, pillar: c.pillar, kind: "class" }} />
      {c.mechanism && (
        <div className="border-l-[3px] bg-card px-4 py-3" style={{ borderColor: p.colour }}>
          <div className="kicker mb-1 !text-green">The mechanism, in brief</div>
          <p className="font-serif text-[16px] leading-relaxed" data-cite="" data-cite-source={c.title} data-cite-author={c.by} data-cite-href={`/class/${c.id}`}>{c.mechanism}</p>
        </div>
      )}
      {c.prompt && <p className="font-serif text-lg italic"><span className="kicker mr-2 not-italic !text-sienna">Prompt</span>{c.prompt}</p>}
      <div className="flex flex-wrap items-center gap-4">
        <Link href={`/class/${c.id}`} className={btn.outline}>Open the full class page</Link>
        <span className="text-[13px] text-muted">Transcript, and My Studio beside it</span>
      </div>
    </article>
  );
}

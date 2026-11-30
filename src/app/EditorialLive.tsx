"use client";
// Parts of the Editorial page that follow the Curator's Bench: the dates line, "Coming next" and the Community Margin.
import Link from "next/link";
import { Kicker, SectionBar } from "@/components/ui";
import { useBench } from "@/lib/bench";
import { useMedia, VideoPlayer } from "@/components/Embed";
import { MEMBERS, RUNNING, SHARED, currentChapter, currentWeek, dayMonth, endOf, fullDate, pillarOf } from "@/lib/content";

export function DatesLine() {
  const b = useBench();
  const s = b.edSettings(RUNNING.id);
  const e = { ...RUNNING, weeks: s.weeks };
  const ch = currentChapter(e);
  return (
    <p className="mb-5 text-[13px] text-ink2">
      Running {dayMonth(e.start, true)} – {fullDate(endOf(e))} · {e.weeks} weeks · now in week {currentWeek(e)}, chapter {ch.n} of {e.chapters.length}
    </p>
  );
}

export function ComingNext() {
  const { nextPlanned: n } = useBench();
  if (!n) return null;
  return (
    <section className="border border-line bg-sheet p-6 sm:p-8">
      <SectionBar colour={pillarOf("frontier").colour} />
      <Kicker className="mb-2">Coming next · Issue {n.issue}</Kicker>
      <div className="font-serif text-[28px] leading-tight">{n.title}</div>
      {n.line && <p className="mt-1 font-serif text-lg italic text-ink2">{n.line}</p>}
      <p className="mt-3 text-[13px] text-muted">Starts {fullDate(n.start)} · {n.weeks} weeks</p>
    </section>
  );
}

export function MarginList() {
  const b = useBench();
  const picks = b.margin.filter((id) => !b.hidden.includes(id)).map((id) => SHARED.find((s) => s.id === id)).filter(Boolean);
  if (picks.length === 0) return <p className="font-serif italic text-muted">The editor hasn’t chosen pieces for this issue yet.</p>;
  return (
    <div className="flex flex-col gap-8">
      {picks.map((n) => {
        const m = MEMBERS.find((x) => x.id === n!.by)!;
        return (
          <div key={n!.id} className="flex flex-col gap-3 border-b border-line pb-8">
            <div className="text-xs font-medium text-green">{n!.format} · {pillarOf(n!.pillar).short}</div>
            <div className="font-serif text-[21px] leading-tight">{n!.title}</div>
            {n!.format === "Voice Note" && <div className="flex items-center gap-3 text-xs text-muted"><span className="flex h-8 w-8 items-center justify-center rounded-full border border-ink pl-0.5 text-[10px] text-ink" aria-hidden="true">▶</span><span className="h-0.5 flex-1 bg-line" />{n!.dur}</div>}
            <div data-cite="" data-cite-source={n!.title} data-cite-author={m.name} data-cite-href={`/commons?note=${n!.id}`}
              className={`font-serif text-[16px] leading-relaxed text-poem ${n!.format === "Poem" ? "whitespace-pre-line" : ""} ${n!.format === "Voice Note" ? "italic" : ""}`}>
              {n!.format === "Poem" ? n!.body.split("\n\n").slice(0, 2).join("\n\n") : n!.body.split("\n\n")[0]}
            </div>
            <div className="flex items-center justify-between gap-3 text-[13px]">
              <Link href={`/members/${m.id}`} className="text-muted hover:text-ink">{m.name}</Link>
              <Link href={`/commons?note=${n!.id}`} className="text-green hover:text-ink">Read in The Commons →</Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** This chapter's Doorway, playing right here on the Editorial page. */
export function DoorwayPlayer({ id }: { id: string }) {
  const m = useMedia(id);
  if (!m) return null;
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-4 top-14 z-10 bg-paper px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">The Doorway · 3 min</span>
      <VideoPlayer m={m} />
    </div>
  );
}

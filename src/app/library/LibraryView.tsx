"use client";
import Link from "next/link";
import { useState } from "react";
import { PILLARS, EDITORIALS, endOf, dayMonth, fullDate, worksOfEditorial, WORKS, pillarOf, type Work } from "@/lib/content";
import { BrowseControls, PillarHeader, START_BROWSE } from "@/components/Browse";
import { EvidenceMark, PageTitle, PillarGlyph, SectionBar } from "@/components/ui";
import { HeroMotifs } from "@/components/Motifs";
import { InlineMedia, PreviewButton } from "@/components/Embed";
import { useBench } from "@/lib/bench";

export default function LibraryView() {
  const [b, setB] = useState(START_BROWSE);
  const bench = useBench();
  const endShown = (e: (typeof EDITORIALS)[number]) => endOf({ start: e.start, weeks: bench.edSettings(e.id).weeks });
  const order = (a: string, c: string) => (b.newest ? c.localeCompare(a) : a.localeCompare(c));
  const live = EDITORIALS.filter((e) => e.status !== "planned");

  const topics = live
    .filter((e) => b.pillar === "all" || e.works.some((id) => WORKS[id].pillar === b.pillar))
    .filter((e) => !b.q || (e.title + " " + e.subtitle).toLowerCase().includes(b.q.toLowerCase()))
    .sort((a, c) => order(a.start, c.start));

  const pillarWorks = b.pillar === "all" ? [] : live
    .flatMap((e) => worksOfEditorial(e).filter((w) => w.pillar === b.pillar).map((w) => ({ w, e })))
    .sort((x, y) => order(x.e.start, y.e.start));

  return (
    <main className="mx-auto max-w-[1240px] px-4 pb-24 pt-12 sm:px-8">
      <PageTitle kicker="Every editorial, past and present" title="The Living Library" motifs={<HeroMotifs a="column" b="helix" accentA="philosophy" accentB="body" />}>
        Each editorial becomes a Synthesis Path once its run ends. Read across a topic to see one question from several angles, or down a pillar to follow a single field.
      </PageTitle>
      <BrowseControls b={b} set={setB} search />

      {b.view === "topic" ? (
        <div className="flex flex-col">
          {topics.length === 0 && <p className="font-serif italic text-muted">No topics match. Try another pillar or clear the search.</p>}
          {topics.map((e) => (
            <section key={e.id} className="border-b border-ink py-9 first:pt-2">
              <SectionBar colour={PILLARS[(e.issue + 2) % 6].colour} />
              <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
                <h2 className="font-serif text-[clamp(28px,4vw,42px)] font-normal leading-tight">{e.title}</h2>
                <span className="text-[11px] uppercase tracking-[0.12em] text-muted">
                  Issue {e.issue} · {dayMonth(e.start)} – {fullDate(endShown(e))}
                  {e.status === "running" ? <span className="ml-2 text-green">· Running now</span> : " · Synthesis Path"}
                </span>
              </div>
              <p className="mt-2 font-serif text-lg italic text-muted">{e.subtitle} <Link href={`/guides/${e.id}`} className="ml-1 font-sans text-[13px] not-italic text-green underline underline-offset-4">Study guide</Link></p>
              <ol className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-x-6 gap-y-5">
                {worksOfEditorial(e).map((w, i) => (
                  <li key={w.id} className={b.pillar !== "all" && w.pillar !== b.pillar ? "opacity-40" : ""}>
                    <div className="vib-only mb-3"><InlineMedia id={w.id} tile /></div>
                    <Sitting w={w} n={i + 1} href={`/work/${w.id}?via=topic`} />
                    <span className="vib-only mt-1 line-clamp-2 text-[13px] text-ink2">{w.mechanism}</span>
                    <div className="quiet-only"><PreviewButton id={w.id} className="mt-2" /></div>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      ) : (
        <div>
          <PillarHeader id={b.pillar as Exclude<typeof b.pillar, "all">} />
          <ul>
            {pillarWorks.map(({ w, e }) => (
              <li key={w.id} className="flex flex-wrap items-center gap-x-4 border-b border-line sm:flex-nowrap">
                <Link href={`/work/${w.id}?via=pillar`} className="grid min-w-0 flex-1 gap-x-6 gap-y-1 py-4 hover:bg-hover sm:grid-cols-[minmax(0,1fr)_auto] sm:px-2">
                  <span>
                    <span className="block font-serif text-xl">{w.title}</span>
                    <span className="vib-only mt-1 line-clamp-1 text-[13px] text-ink2">{w.mechanism}</span>
                    <span className="text-[13px] text-muted">{w.by} · {w.form}{bench.tagShown(w.pillar, w.tag) ? ` · ${bench.tagShown(w.pillar, w.tag)}` : ""} · in “{e.title}”</span>
                  </span>
                  <span className="self-center"><EvidenceMark ev={w.ev} /></span>
                </Link>
                <div className="quiet-only mb-3 sm:mb-0"><PreviewButton id={w.id} /></div>
                <div className="vib-only mb-4 w-full sm:mb-0 sm:w-72"><InlineMedia id={w.id} tile /></div>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-16 text-center font-serif italic text-muted">That’s the whole library so far. Each editorial joins it when its run ends.</p>
    </main>
  );
}

function Sitting({ w, n, href }: { w: Work; n: number; href: string }) {
  const p = pillarOf(w.pillar);
  return (
    <Link href={href} className="group block">
      <span className="flex items-center gap-2">
        <PillarGlyph id={w.pillar} />
        <span className="h-px flex-1 bg-line" aria-hidden="true" />
      </span>
      <span className="mt-2 block text-[11px] uppercase tracking-[0.14em]" style={{ color: p.colour }}>{n} · {p.short}</span>
      <span className="mt-1 block font-serif text-[18px] leading-snug group-hover:underline group-hover:underline-offset-4">{w.title}</span>
      <span className="mt-1 block text-xs text-muted">{w.by}</span>
    </Link>
  );
}

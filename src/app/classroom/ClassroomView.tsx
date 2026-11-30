"use client";
import Link from "next/link";
import { useState } from "react";
import { BrowseControls, PillarHeader, START_BROWSE } from "@/components/Browse";
import { EvidenceMark, Kicker, PageTitle, PillarGlyph, SectionBar, btn } from "@/components/ui";
import { Card } from "@/components/Card";
import { InlineMedia, PreviewButton } from "@/components/Embed";
import { HeroMotifs } from "@/components/Motifs";
import { useBench } from "@/lib/bench";
import LiveView from "./LiveView";
import { PILLARS, MEMBERS, LIVE_NOW, SCHEDULE, dayMonth, fullDate, pillarOf, type ClassItem } from "@/lib/content";

type Tab = "live" | "classes";
const PILLAR_CYCLE = PILLARS.map((p) => p.id);

export default function ClassroomView({ start }: { start: Tab }) {
  const [tab, setTab] = useState<Tab>(start);
  return (
    <>
      <div className="border-b border-line">
        <div className="mx-auto flex max-w-[1240px] justify-center gap-5 px-4 sm:px-8" role="tablist" aria-label="The Classroom">
          {([["live", "Live classes"], ["classes", "Classes"]] as [Tab, string][]).map(([k, label]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
              className={`border-b-2 px-1 pb-3.5 pt-4 font-serif text-[17px] sm:text-[19px] ${tab === k ? "border-green text-green" : "border-transparent text-muted hover:text-ink"}`}>
              {label}
            </button>
          ))}
        </div>
      </div>
      {tab === "live" ? <LiveView /> : <Classes />}
    </>
  );
}

function Classes() {
  const bench = useBench();
  const CLASSES = bench.allClasses, CLASS_TOPICS = bench.allTopics;
  const [b, setB] = useState(START_BROWSE);
  const order = (a: string, c: string) => (b.newest ? c.localeCompare(a) : a.localeCompare(c));
  const inTopic = (id: string) => CLASSES.filter((c) => c.topicId === id).sort((a, c) => a.date.localeCompare(c.date));
  const topics = CLASS_TOPICS
    .filter((t) => b.pillar === "all" || inTopic(t.id).some((c) => c.pillar === b.pillar))
    .filter((t) => !b.q || (t.title + " " + t.subtitle + " " + t.owner).toLowerCase().includes(b.q.toLowerCase()))
    .sort((a, c) => order(a.date, c.date));
  const byPillar = b.pillar === "all" ? [] : CLASSES.filter((c) => c.pillar === b.pillar).sort((a, c) => order(a.date, c.date));

  return (
    <main className="mx-auto max-w-[1240px] px-4 pb-24 pt-12 sm:px-8">
      <PageTitle kicker="The Classroom archive" title="Classes" motifs={<HeroMotifs a="amphitheatre" b="circuit" accentA="history" accentB="frontier" />}>
        Series made by Fellows, recordings of past live classes, and lectures from elsewhere that the editor has chosen, always credited to their creators.
      </PageTitle>
      <BrowseControls b={b} set={setB} search />
      {b.view === "topic" ? (
        topics.map((t, i) => (
          <section key={t.id} className="border-b border-ink py-9 first:pt-2">
            <SectionBar colour={pillarOf(inTopic(t.id)[0]?.pillar ?? PILLAR_CYCLE[i % 6]).colour} />
            <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
              <h2 className="font-serif text-[clamp(26px,3.5vw,38px)] font-normal leading-tight">{t.title}</h2>
              <span className="text-[11px] uppercase tracking-[0.12em] text-muted">
                {(() => {
                  const s = bench.allSeries.find((x) => x.id === t.seriesId);
                  const m = s && MEMBERS.find((x) => x.id === s.fellow);
                  return m ? <>A series by <Link href={`/members/${m.id}`} className="text-ink2 underline underline-offset-4 hover:text-ink">{m.name}</Link></> : t.owner;
                })()} · {dayMonth(t.date)}
              </span>
            </div>
            <p className="mt-2 font-serif text-lg italic text-muted">{t.subtitle}</p>
            <ol className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-x-6 gap-y-5">
              {inTopic(t.id).map((c, i) => (
                <li key={c.id} className={b.pillar !== "all" && c.pillar !== b.pillar ? "opacity-40" : ""}>{!c.comingSoon && <div className="vib-only mb-3"><InlineMedia id={c.id} tile /></div>}<ClassStep c={c} n={i + 1} />{!c.comingSoon && <><span className="vib-only mt-1 line-clamp-2 text-[13px] text-ink2">{c.mechanism}</span><div className="quiet-only"><PreviewButton id={c.id} className="mt-2" /></div></>}</li>
              ))}
            </ol>
          </section>
        ))
      ) : (
        <div>
          <PillarHeader id={b.pillar as Exclude<typeof b.pillar, "all">} />
          {byPillar.length === 0 && <p className="font-serif italic text-muted">No classes in this pillar yet.</p>}
          <ul>
            {byPillar.map((c) => (
              <li key={c.id} className="border-b border-line">
                {c.comingSoon ? (
                  <div className="py-4 text-muted sm:px-2"><span className="block font-serif text-xl">{c.title}</span><span className="text-[13px]">Coming soon · {fullDate(c.date)} · {c.by}</span></div>
                ) : (
                  <div className="flex flex-wrap items-center gap-x-4 sm:flex-nowrap">
                  <Link href={`/class/${c.id}`} className="grid min-w-0 flex-1 gap-x-6 gap-y-1 py-4 hover:bg-hover sm:grid-cols-[minmax(0,1fr)_auto] sm:px-2">
                    <span><span className="block font-serif text-xl">{c.title}</span>
                      <span className="text-[13px] text-muted">{c.by} · {c.mins} min{c.tag ? ` · ${c.tag}` : ""}{c.credit ? ` · from ${c.credit.channel}` : ""}</span></span>
                    <span className="self-center"><EvidenceMark ev={c.ev} /></span>
                  </Link>
                  <div className="quiet-only mb-3 sm:mb-0"><PreviewButton id={c.id} /></div>
                  <div className="vib-only mb-4 w-full sm:mb-0 sm:w-72"><InlineMedia id={c.id} tile /></div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}

function ClassStep({ c, n }: { c: ClassItem; n: number }) {
  const p = pillarOf(c.pillar);
  const inner = (
    <>
      <span className="flex items-center gap-2"><PillarGlyph id={c.pillar} /><span className="h-px flex-1 bg-line" aria-hidden="true" /></span>
      <span className="mt-2 block text-[11px] uppercase tracking-[0.14em]" style={{ color: p.colour }}>{n} · {p.short}</span>
      <span className="mt-1 block font-serif text-[18px] leading-snug">{c.title}</span>
      <span className="mt-1 block text-xs text-muted">{c.comingSoon ? `Coming soon · ${dayMonth(c.date)}` : c.credit ? `${c.mins} min · from ${c.credit.platform}` : `${c.mins} min`}</span>
    </>
  );
  return c.comingSoon ? <div className="[&_.font-serif]:text-ink2">{inner}</div> : <Link href={`/class/${c.id}`} className="block hover:[&>span:nth-child(3)]:underline">{inner}</Link>;
}


/** A person's name, linked to their page when they're a member. */
function Person({ name }: { name: string }) {
  const m = MEMBERS.find((x) => x.name === name);
  return m ? <Link href={`/members/${m.id}`} className="underline underline-offset-4 hover:text-ink">{name}</Link> : <>{name}</>;
}

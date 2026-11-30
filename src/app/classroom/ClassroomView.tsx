"use client";
import Link from "next/link";
import { useState } from "react";
import { BrowseControls, PillarHeader, START_BROWSE } from "@/components/Browse";
import { EvidenceMark, Kicker, PageTitle, PillarGlyph, SectionBar, btn } from "@/components/ui";
import { Card } from "@/components/Card";
import { InlineMedia, PreviewButton } from "@/components/Embed";
import { HeroMotifs } from "@/components/Motifs";
import { useBench } from "@/lib/bench";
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
      {tab === "live" ? <Live /> : <Classes />}
    </>
  );
}

function Live() {
  const [q, setQ] = useState("");
  const [hint, setHint] = useState("");
  const [mine, setMine] = useState<string[]>([]);
  const offer = () => {
    const t = q.trim();
    if (t.split(/\s+/).length < 6) return setHint("Take a moment: a full sentence helps the hosts understand what you’re reaching for.");
    setMine((m) => [...m, t]); setQ(""); setHint("Thank you. Your question is with the hosts.");
  };
  return (
    <main className="mx-auto max-w-[1240px] px-4 pb-24 pt-12 sm:px-8">
      <div className="relative isolate mb-10">
        <HeroMotifs a="amphitheatre" b="laurel" accentA="history" accentB="body" />
        <div className="max-w-[760px]">
        <div className="mb-3.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-green">
          <span className="pulse h-[7px] w-[7px] rounded-full bg-[#2d6a4f]" />Live now · Featured · This issue’s live class
        </div>
        <h1 className="mb-3.5 font-serif text-[clamp(36px,5vw,56px)] font-normal leading-[1.05] tracking-[-0.015em]">{LIVE_NOW.title}</h1>
        <p className="pretty font-serif text-[19px] text-ink2">{LIVE_NOW.blurb}</p>
        </div>
      </div>
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-7">
          <div className="grid gap-3 sm:grid-cols-2">
            {LIVE_NOW.hosts.map((h) => (
              <div key={h.name} className="stripes relative aspect-[4/3]">
                <div className="absolute left-3.5 top-3.5 font-mono text-[11px] text-[#8e8c84]">{h.cam}</div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 to-transparent px-4 py-3.5 text-paper">
                  <div className="font-serif text-[19px]">{h.name}</div>
                  <div className="text-xs text-[#cfcdc6]">{h.badge}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="grid gap-7 sm:grid-cols-2">
            {LIVE_NOW.hosts.map((h) => (
              <div key={h.name}><Kicker className="mb-2">{h.kind}</Kicker>
                <div className="mb-1.5 font-serif text-[21px]"><Person name={h.name} /></div><p className="pretty text-sm text-ink2">{h.bio}</p></div>
            ))}
          </div>
          <div>
            <SectionBar colour={pillarOf("history").colour} />
            <Kicker className="border-b border-ink pb-2.5">Tonight’s arc · 90 minutes</Kicker>
            {LIVE_NOW.arc.map(([time, title, note, state]) => (
              <div key={time} className="grid grid-cols-[56px_minmax(0,1fr)_auto] items-baseline gap-4 border-b border-line py-4">
                <span className="text-[13px] tabular-nums text-muted">{time}</span>
                <div><div className="font-serif text-lg">{title}</div><div className="text-[13px] text-muted">{note}</div></div>
                <span className={`text-xs font-medium ${state === "Now" ? "text-green" : "text-muted"}`}>{state}</span>
              </div>
            ))}
          </div>
          <section>
            <SectionBar colour={pillarOf("frontier").colour} />
            <Kicker className="mb-5 border-b border-ink pb-2.5">Coming up live</Kicker>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {SCHEDULE.map((s) => (
                <Card key={s.title} pillar={s.pillar} kicker={s.when} title={s.title} meta={<><Person name={s.host} /> · {s.series}</>} />
              ))}
            </div>
            <p className="mt-3 text-[13px] text-muted">When nothing is live, this page shows what’s coming up.</p>
          </section>
        </div>
        <aside className="flex min-w-0 flex-col gap-6">
          <div className="bg-green p-7 text-paper">
            <div className="mb-3 text-[11px] font-medium uppercase tracking-[0.16em] text-green-pale">Live reflection · sit with this for a minute</div>
            <div className="pretty font-serif text-[25px] leading-snug">{LIVE_NOW.reflection}</div>
          </div>
          <div className="flex flex-col gap-3 border border-line bg-sheet p-6">
            <label htmlFor="q" className="font-serif text-[22px]">Submit a thoughtful question</label>
            <p className="text-[13px] text-muted">One or two sentences is plenty. Questions are read by the hosts, not ranked by the room.</p>
            <textarea id="q" value={q} onChange={(e) => { setQ(e.target.value); setHint(""); }} placeholder="I’ve been wondering…"
              className="min-h-28 resize-y border border-line bg-card px-3.5 py-3 font-serif text-[17px]" />
            <div aria-live="polite">{hint && <div className="text-[13px] text-muted">{hint}</div>}</div>
            <button type="button" className={`${btn.primary} self-end`} onClick={offer}>Offer this question</button>
            {mine.length > 0 && (
              <div className="flex flex-col gap-2.5 border-t border-line pt-3">
                {mine.map((m, i) => <div key={i}><div className="font-serif">{m}</div><div className="text-xs text-green">With the hosts for the closing discussion</div></div>)}
              </div>
            )}
          </div>
          <div>
            <Kicker className="mb-3">On the table tonight</Kicker>
            {LIVE_NOW.table.map((t) => (
              <div key={t.text} className="border-t border-line py-3.5"><div className="font-serif text-[17px]">“{t.text}”</div><div className="mt-1 text-xs text-muted">{t.who}</div></div>
            ))}
          </div>
        </aside>
      </div>
    </main>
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
  return c.comingSoon ? <div className="opacity-60">{inner}</div> : <Link href={`/class/${c.id}`} className="block hover:[&>span:nth-child(3)]:underline">{inner}</Link>;
}


/** A person's name, linked to their page when they're a member. */
function Person({ name }: { name: string }) {
  const m = MEMBERS.find((x) => x.name === name);
  return m ? <Link href={`/members/${m.id}`} className="underline underline-offset-4 hover:text-ink">{name}</Link> : <>{name}</>;
}

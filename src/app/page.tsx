import Link from "next/link";
import HomeTabs from "@/components/HomeTabs";
import { HeroMotifs } from "@/components/Motifs";
import { Kicker, PillarGlyph, PillarLabel, btn } from "@/components/ui";
import {
  LIVE_NOW, MEMBERS, NEXT_EDITORIAL, RUNNING, SHARED, WORKS, currentChapter, currentWeek, dayMonth, endOf, fullDate, pillarOf,
} from "@/lib/content";

const MARGIN = ["fo-recovery", "fo-plague", "fo-stairs"];

export default function EditorialPage() {
  const e = RUNNING;
  const ch = currentChapter(e);
  const doorway = ch.works.map((id) => WORKS[id]).find((w) => w.video) ?? WORKS[ch.works[0]];
  const pillars = new Set(e.works.map((id) => WORKS[id].pillar)).size;

  return (
    <>
      <HomeTabs active="editorial" />
      <main className="mx-auto max-w-[1240px] px-4 pb-24 pt-12 sm:px-8">
        <div className="relative isolate mb-12">
        <HeroMotifs a="arch" b="cell" accentA="history" accentB="body" />
        <div className="max-w-[780px]">
          <Kicker className="mb-2">Issue {e.issue} · This Issue’s Editorial</Kicker>
          <p className="mb-5 text-[13px] text-ink2">
            Running {dayMonth(e.start, true)} – {fullDate(endOf(e))} · {e.weeks} weeks · now in week {currentWeek(e)}, chapter {ch.n} of {e.chapters.length}
          </p>
          <h1 className="mb-3 font-serif text-[clamp(40px,6vw,68px)] font-normal leading-[1.02] tracking-[-0.02em]">{e.title}</h1>
          <p className="mb-4 font-serif text-[clamp(22px,3vw,28px)] italic text-green">{e.question}</p>
          <p className="pretty font-serif text-[20px] leading-[1.5] text-ink2">{e.intro}</p>
        </div>
        </div>

        <div className="grid gap-14 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-14">
            <article className="flex flex-col gap-5">
              <Link href={`/work/${doorway.id}?via=topic`} className="stripes relative flex aspect-video items-center justify-center" aria-label={`Watch the Doorway: ${doorway.title}`}>
                <span className="absolute left-4 top-4 bg-paper px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">The Doorway · 3 min · Chapter {ch.n}</span>
                <span className="absolute bottom-4 left-4 font-mono text-xs text-[#8e8c84]">doorway — {doorway.title.toLowerCase()}</span>
                <span className="flex h-[76px] w-[76px] items-center justify-center rounded-full border-[1.5px] border-paper pl-1.5 text-[22px] text-paper" aria-hidden="true">▶</span>
              </Link>
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div className="min-w-0 flex-[1_1_360px]">
                  <PillarLabel id={doorway.pillar} />
                  <h2 className="mb-2 mt-1.5 font-serif text-[32px] font-normal leading-tight">{doorway.title}</h2>
                  <p className="pretty mb-1.5 max-w-[560px] text-ink2">{ch.desc}</p>
                  <div className="text-[13px] text-muted">{doorway.by}</div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link href={`/work/${doorway.id}?via=topic`} className={btn.primary}>Watch 3-Min Intro</Link>
                  <Link href={`/work/${doorway.id}?via=topic`} className={btn.outline}>Enter Full Lecture{doorway.video ? ` · ${doorway.video.mins} min` : ""}</Link>
                </div>
              </div>
            </article>

            <section>
              <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2 border-b border-ink pb-3">
                <h3 className="font-serif text-[26px] font-normal">{e.chapters.length} chapters</h3>
                <span className="text-[13px] text-muted">{pillars} pillars, one question</span>
              </div>
              {e.chapters.map((c) => {
                const state = c.n < ch.n ? "Revisit" : c.n === ch.n ? "This chapter" : "Coming";
                return (
                  <div key={c.n} className="grid gap-x-6 gap-y-2 border-b border-line py-7 sm:grid-cols-[96px_minmax(0,1fr)]">
                    <div>
                      <div className="kicker !tracking-[0.14em]">Chapter {c.n}</div>
                      <div className="text-xs text-muted">{c.weeks}</div>
                      <div className={`mt-1.5 text-xs font-medium ${state === "This chapter" ? "text-green" : "text-muted"}`}>{state}</div>
                    </div>
                    <div>
                      <h4 className="mb-2 font-serif text-2xl font-normal leading-tight">{c.title}</h4>
                      <p className="pretty mb-4 max-w-[620px] text-ink2">{c.desc}</p>
                      <div className="flex flex-wrap gap-2.5">
                        {c.works.map((id) => {
                          const w = WORKS[id];
                          return (
                            <Link key={id} href={`/work/${id}?via=topic`} className="flex flex-col gap-0.5 rounded-[2px] border border-line bg-card px-3.5 py-2.5 hover:border-green">
                              <span className="flex items-center gap-2 font-serif text-base"><PillarGlyph id={w.pillar} />{w.title}</span>
                              <span className="text-xs text-muted">{pillarOf(w.pillar).short} · {w.by} · {w.video ? `${w.video.mins} min` : w.length}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </section>

            <Link href="/classroom" className="flex flex-wrap items-center justify-between gap-6 bg-green p-7 text-paper sm:p-9">
              <span className="block min-w-0 flex-[1_1_360px]">
                <span className="mb-3 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-green-pale">
                  <span className="pulse h-[7px] w-[7px] rounded-full bg-[#9fd3b0]" />The Classroom · Live now
                </span>
                <span className="mb-2 block font-serif text-[30px] leading-tight">{LIVE_NOW.title}</span>
                <span className="block text-sm text-green-pale">This issue’s live class, with the editor and Fellow Mira Okonkwo-Hale</span>
              </span>
              <span className="border border-paper px-5 py-3 text-sm font-medium">Take a seat →</span>
            </Link>

            <section className="border border-line bg-sheet p-6 sm:p-8">
              <Kicker className="mb-2">Coming next · Issue {NEXT_EDITORIAL.issue}</Kicker>
              <div className="font-serif text-[28px] leading-tight">{NEXT_EDITORIAL.title}</div>
              <p className="mt-1 font-serif text-lg italic text-ink2">{NEXT_EDITORIAL.line}</p>
              <p className="mt-3 text-[13px] text-muted">Starts {fullDate(NEXT_EDITORIAL.start)} · {NEXT_EDITORIAL.weeks} weeks</p>
            </section>
          </div>

          <aside className="min-w-0 border-t border-line pt-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <Kicker className="mb-2">The Community Margin</Kicker>
            <p className="mb-7 font-serif text-[17px] italic leading-snug text-ink2">Shared notes members made in response to this issue, chosen by the editor. Highlight any passage to cite it.</p>
            <div className="flex flex-col gap-8">
              {MARGIN.map((id) => {
                const n = SHARED.find((s) => s.id === id)!;
                const m = MEMBERS.find((x) => x.id === n.by)!;
                return (
                  <div key={id} className="flex flex-col gap-3 border-b border-line pb-8">
                    <div className="text-xs font-medium text-green">{n.format} · {pillarOf(n.pillar).short}</div>
                    <div className="font-serif text-[21px] leading-tight">{n.title}</div>
                    {n.format === "Voice Note" && <div className="flex items-center gap-3 text-xs text-muted"><span className="flex h-8 w-8 items-center justify-center rounded-full border border-ink pl-0.5 text-[10px] text-ink" aria-hidden="true">▶</span><span className="h-0.5 flex-1 bg-line" />{n.dur}</div>}
                    <div data-cite="" data-cite-source={n.title} data-cite-author={m.name} data-cite-href={`/commons?note=${n.id}`}
                      className={`font-serif leading-relaxed text-poem ${n.format === "Poem" ? "whitespace-pre-line text-[16px]" : "text-[16px]"} ${n.format === "Voice Note" ? "italic" : ""}`}>
                      {n.format === "Poem" ? n.body.split("\n\n").slice(0, 2).join("\n\n") : n.body.split("\n\n")[0]}
                    </div>
                    <div className="flex items-center justify-between gap-3 text-[13px]">
                      <Link href={`/members/${m.id}`} className="text-muted hover:text-ink">{m.name}</Link>
                      <Link href={`/commons?note=${n.id}`} className="text-green hover:text-ink">Read in The Commons →</Link>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-5 text-[13px] text-muted">Citations are private. The author receives a quiet note that their words travelled into someone’s Studio.</p>
          </aside>
        </div>
      </main>
    </>
  );
}

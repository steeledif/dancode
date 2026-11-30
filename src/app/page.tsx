import Link from "next/link";
import HomeTabs from "@/components/HomeTabs";
import { ComingNext, DatesLine, DoorwayPlayer, IssueStrip, MarginList } from "./EditorialLive";
import { InlineMedia, PreviewButton } from "@/components/Embed";
import { Kicker, PillarLabel, SectionBar, btn } from "@/components/ui";
import { Card } from "@/components/Card";
import {
  LIVE_NOW, RUNNING, WORKS, currentChapter, pillarOf,
} from "@/lib/content";


export default function EditorialPage() {
  const e = RUNNING;
  const ch = currentChapter(e);
  const doorway = ch.works.map((id) => WORKS[id]).find((w) => w.video) ?? WORKS[ch.works[0]];
  const pillars = new Set(e.works.map((id) => WORKS[id].pillar)).size;

  return (
    <>
      <HomeTabs active="editorial" />
      <main className="mx-auto max-w-[1240px] px-4 pb-24 pt-7 sm:px-8">
        {/* Kept short so the strip of works sits on the first screen of a laptop (owner, 30 Nov 2026). */}
        <div className="mb-7">
          <DatesLine issue={e.issue} />
          <div className="grid items-end gap-x-12 gap-y-3 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
            <div>
              <h1 className="mb-1.5 font-serif text-[clamp(32px,3.9vw,48px)] font-normal leading-[1.05] tracking-[-0.015em]">{e.title}</h1>
              <p className="font-serif text-[clamp(19px,2vw,23px)] italic text-green">{e.question}</p>
            </div>
            <p className="pretty font-serif text-[16.5px] leading-[1.5] text-ink2">{e.intro}</p>
          </div>
        </div>

        <IssueStrip />

        <div className="grid gap-14 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-14">
            <article className="flex flex-col gap-5">
              <DoorwayPlayer id={doorway.id} />
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div className="min-w-0 flex-[1_1_360px]">
                  <PillarLabel id={doorway.pillar} />
                  <h2 className="mb-2 mt-1.5 font-serif text-[32px] font-normal leading-tight">{doorway.title}</h2>
                  <p className="pretty mb-1.5 max-w-[560px] text-ink2">{ch.desc}</p>
                  <div className="text-[13px] text-muted">{doorway.by}</div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link href={`/work/${doorway.id}?via=topic`} className={btn.outline}>Open the full page</Link>
                </div>
              </div>
            </article>

            <section>
              <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2 border-b border-ink pb-3">
                <div><SectionBar colour={pillarOf("body").colour} /><h3 className="font-serif text-[26px] font-normal">{e.chapters.length} chapters</h3></div>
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
                      <div className="grid gap-4 sm:grid-cols-2">
                        {c.works.map((id) => {
                          const w = WORKS[id];
                          return (
                            <div key={id} id={`work-${id}`} className="scroll-mt-28 transition-shadow">
                            <Card href={`/work/${id}?via=topic`} pillar={w.pillar} kicker={pillarOf(w.pillar).short}
                              title={w.title} meta={`${w.by} · ${w.video ? `${w.video.mins} min` : w.length}`} overlay={<PreviewButton id={id} />} picture={<InlineMedia id={id} tile />} summary={w.mechanism} />
                            </div>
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

            <ComingNext />
          </div>

          <aside className="min-w-0 border-t border-line pt-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <SectionBar colour={pillarOf("medicine").colour} />
            <Kicker className="mb-2">The Community Margin</Kicker>
            <p className="mb-7 font-serif text-[17px] italic leading-snug text-ink2">Shared notes members made in response to this issue, chosen by the editor. Highlight any passage to cite it.</p>
            <MarginList />
            <p className="mt-5 text-[13px] text-muted">Citations are private. The author receives a quiet note that their words travelled into someone’s Studio.</p>
          </aside>
        </div>
      </main>
    </>
  );
}

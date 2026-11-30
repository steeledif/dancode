import Link from "next/link";
import HomeTabs from "@/components/HomeTabs";
import { ComingNext, DatesLine, DoorwayPlayer, IssueStrip, MarginList } from "./EditorialLive";
import { InlineMedia, PreviewButton } from "@/components/Embed";
import { Kicker, PillarLabel, SectionBar, btn } from "@/components/ui";
import { Card } from "@/components/Card";
import { GreekKey } from "@/components/Motifs";
import {
  LIVE_NOW, RUNNING, WORKS, currentChapter, dayMonth, pillarOf,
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
        <div className="mb-10">
          <DatesLine issue={e.issue} />
          <h1 className="mb-3 font-serif text-[clamp(32px,3.9vw,48px)] font-normal leading-[1.05] tracking-[-0.015em]">{e.title}</h1>
          <p className="mb-5 font-serif text-[clamp(19px,2vw,23px)] italic text-green">{e.question}</p>
          <p className="pretty max-w-[860px] font-serif text-[17px] leading-[1.5] text-ink2">{e.intro}</p>
        </div>

        <IssueStrip />
        {/* Divider between the whole issue and this chapter’s reading (owner, 30 Nov 2026). */}
        <GreekKey keep className="mb-32 opacity-60" />

        <div className="grid gap-14 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-14">
            <article className="flex flex-col gap-4">
              <div>
                <div className="kicker mb-2 !text-green">This chapter’s Doorway · Chapter {ch.n} of {e.chapters.length}: {ch.title}</div>
                <h2 className="mb-1 font-serif text-[32px] font-normal leading-tight">{doorway.title}</h2>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted"><span>{doorway.by}</span><PillarLabel id={doorway.pillar} /></div>
              </div>
              <DoorwayPlayer id={doorway.id} />
              <div className="flex flex-wrap items-end justify-between gap-6">
                <p className="pretty min-w-0 max-w-[560px] flex-[1_1_360px] text-ink2">{ch.desc}</p>
                <Link href={`/work/${doorway.id}?via=topic`} className={btn.outline}>Open the full page</Link>
              </div>
            </article>

            <section>
              <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2 border-b border-ink pb-3">
                <div><SectionBar colour={pillarOf("body").colour} /><h3 className="font-serif text-[26px] font-normal">{e.chapters.length} chapters</h3></div>
                <span className="text-[13px] text-muted">{pillars} pillars, one question</span>
              </div>
              {e.chapters.map((c) => {
                const state = c.n < ch.n ? "past" : c.n === ch.n ? "now" : "coming";
                const opens = new Date(e.start + "T12:00:00Z"); opens.setUTCDate(opens.getUTCDate() + Math.round((c.n - 1) * (e.weeks / e.chapters.length) * 7));
                return (
                  <div key={c.n} className={`grid gap-x-6 gap-y-3 border-b border-line py-7 transition-opacity sm:grid-cols-[150px_minmax(0,1fr)] ${state === "now" ? "my-3 border-l-4 border-l-green bg-[#EEF3EC] px-5 sm:px-6" : state === "past" ? "opacity-[0.72] hover:opacity-100 focus-within:opacity-100" : "opacity-[0.55] hover:opacity-100 focus-within:opacity-100"}`}>
                    <div className="flex flex-row flex-wrap items-center gap-3 sm:flex-col sm:items-start">
                      <div className="kicker !tracking-[0.14em]">Chapter {c.n}</div>
                      <div className="text-xs text-muted">{c.weeks}</div>
                      {state === "now" && <span className="bg-green px-3 py-1.5 text-[13px] font-semibold uppercase tracking-[0.1em] text-paper">Now reading</span>}
                      {state === "past" && <span className="bg-line px-3 py-1.5 text-[13px] font-medium text-ink2">✓ Revisit</span>}
                      {state === "coming" && <span className="border border-ink2 px-3 py-1.5 text-[13px] font-medium text-ink2">Coming · starts {dayMonth(opens.toISOString().slice(0, 10))}</span>}
                    </div>
                    <div>
                      <h4 className={`mb-2 font-serif font-normal leading-tight ${state === "now" ? "text-[28px]" : "text-2xl"}`}>{c.title}</h4>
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
                  <span className="pulse h-[7px] w-[7px] rounded-full bg-[#9fd3b0]" />The Classroom · This issue’s live class
                </span>
                <span className="mb-2 block font-serif text-[30px] leading-tight">{LIVE_NOW.title}</span>
                <span className="block text-sm text-green-pale">With the editor and Fellow Mira Okonkwo-Hale</span>
              </span>
              <span className="border border-paper px-5 py-3 text-sm font-medium">See the live classes →</span>
            </Link>

            <ComingNext />
          </div>

          <aside className="min-w-0 border-t border-line pt-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <SectionBar colour={pillarOf("medicine").colour} />
            <h2 className="mb-2 font-serif text-[26px] font-normal leading-tight">The Community Margin</h2>
            <p className="mb-7 font-serif text-[17px] italic leading-snug text-ink2">Shared notes members made in response to this issue, chosen by the editor. Highlight any passage to cite it.</p>
            <MarginList />
            <p className="mt-5 text-[13px] text-muted">Citations are private. The author receives a quiet note that their words travelled into someone’s Studio.</p>
          </aside>
        </div>
      </main>
    </>
  );
}

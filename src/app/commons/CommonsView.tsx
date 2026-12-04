"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BrowseControls, START_BROWSE } from "@/components/Browse";
import { PageTitle, PillarGlyph, SectionBar, chipClass } from "@/components/ui";
import { FORMATS, MEMBERS, SHARED, dayMonth, fullDate, pillarOf, sourceOf, topicDate, topicTitle, type Format, type SharedNote, done } from "@/lib/content";
import { useStudio } from "@/lib/studio";
import NoteReader from "@/components/NoteReader";
import { HeroMotifs } from "@/components/Motifs";
import { useBench } from "@/lib/bench";


export default function CommonsView({ start }: { start?: string }) {
  const { notes } = useStudio();
  const bench = useBench();
  const [b, setB] = useState(START_BROWSE);
  const [fmt, setFmt] = useState<Format | "all">("all");
  const [sel, setSel] = useState<string | undefined>(start);

  const all: (SharedNote & { self?: boolean; img?: string })[] = useMemo(() => {
    const mine = notes.filter((n) => n.shared).flatMap((n) => {
      const s = sourceOf(n.workId);
      return s ? [{ id: n.id, by: "you", format: n.format, title: n.title, stand: "", date: n.date, pillar: s.pillar, topicId: s.topicId, workId: n.workId, body: n.body, dur: n.dur, self: true, img: n.img }] : [];
    });
    return [...mine, ...SHARED].filter((n) => !bench.hidden.includes(n.id));
  }, [notes, bench.hidden]);

  const order = (a: string, c: string) => (b.newest ? c.localeCompare(a) : a.localeCompare(c));
  const shown = all
    .filter((n) => fmt === "all" || n.format === fmt)
    .filter((n) => b.pillar === "all" || n.pillar === b.pillar)
    .sort((x, y) => order(x.date, y.date));
  const groups = b.view === "topic"
    ? [...new Set(shown.map((n) => n.topicId))]
      .filter((t) => !b.q || topicTitle(t).toLowerCase().includes(b.q.toLowerCase()))
      .sort((x, y) => order(topicDate(x), topicDate(y)))
      .map((t) => ({ key: t, title: topicTitle(t), items: shown.filter((n) => n.topicId === t) }))
    : [{ key: "pillar", title: "", items: shown }];
  const visible = groups.flatMap((g) => g.items);
  const cur = visible.find((n) => n.id === sel) ?? visible[0];

  return (
    <main className="mx-auto max-w-[1240px] px-4 pb-24 pt-12 sm:px-8">
      <PageTitle kicker="Shared notes from members" title="The Commons" motifs={<HeroMotifs a="laurel" b="neuron" accentA="philosophy" accentB="psychology" />}>
        Notes members have chosen to share: writing, poems, sketches and spoken reflections. Ordered by date, never by popularity. There are no likes or comments here. If something moves you, highlight it and cite it.
      </PageTitle>
      <p className="-mt-4 mb-8 text-[15px] text-ink2">Prefer to read with others? <Link href="/clubs" className="text-green underline underline-offset-4">Join a book club</Link>.</p>
      <BrowseControls b={b} set={setB} search
        extra={
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Format">
            <span className="w-full text-xs text-muted sm:w-auto sm:pr-2">Format</span>
            <button type="button" className={chipClass(fmt === "all")} aria-pressed={fmt === "all"} onClick={() => setFmt("all")}>All formats</button>
            {FORMATS.map((f) => <button key={f} type="button" className={chipClass(fmt === f)} aria-pressed={fmt === f} onClick={() => setFmt(f)}>{done(f)}</button>)}
          </div>
        } />

      {visible.length === 0 ? <p className="font-serif italic text-muted">Nothing shared here yet.</p> : (
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
          <div className="flex min-w-0 flex-col">
            {groups.map((g) => (
              <div key={g.key}>
                {g.title && (
                  <div className="pt-6 first:pt-0">
                    <SectionBar colour={pillarOf(g.items[0].pillar).colour} />
                    <div className="kicker border-b border-ink pb-2">{g.title}</div>
                  </div>
                )}
                {g.items.map((n) => {
                  const on = n.id === cur?.id;
                  const p = pillarOf(n.pillar);
                  return (
                    <button key={n.id} type="button" onClick={() => setSel(n.id)} aria-current={on ? "true" : undefined}
                      className={`flex w-full flex-col gap-1.5 border-b border-l-2 border-b-line px-5 py-5 text-left hover:bg-[#f2f0ea] ${on ? "bg-sheet" : "border-l-transparent"}`}
                      style={on ? { borderLeftColor: p.colour } : undefined}>
                      <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: p.colour }}><PillarGlyph id={n.pillar} />{done(n.format)} · {p.short}</span>
                      <span className="font-serif text-[22px] leading-tight">{n.title}</span>
                      {n.stand && <span className="vib-only text-sm leading-normal text-ink2">{n.stand}</span>}
                      <span className="text-xs text-muted">{n.self ? "You" : MEMBERS.find((m) => m.id === n.by)?.name} · {dayMonth(n.date)}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          {cur && <NoteReader n={cur} prev={visible[visible.indexOf(cur) - 1]} next={visible[visible.indexOf(cur) + 1]} onGo={setSel} />}
        </div>
      )}
    </main>
  );
}

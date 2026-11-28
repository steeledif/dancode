"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BrowseControls, START_BROWSE } from "@/components/Browse";
import { PageTitle, PillarGlyph, SectionBar, chipClass } from "@/components/ui";
import { FORMATS, MEMBERS, SHARED, dayMonth, fullDate, pillarOf, sourceOf, topicDate, topicTitle, type Format, type SharedNote } from "@/lib/content";
import { useStudio } from "@/lib/studio";
import { HeroMotifs } from "@/components/Motifs";
import { useBench } from "@/lib/bench";

const PLURAL: Record<Format, string> = { Write: "Writing", Poem: "Poems", Sketch: "Sketches", "Voice Note": "Voice notes" };

export default function CommonsView({ start }: { start?: string }) {
  const { notes, flagged, flag, say } = useStudio();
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
      <BrowseControls b={b} set={setB} search
        extra={
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Format">
            <span className="w-full text-xs text-muted sm:w-auto sm:pr-2">Format</span>
            <button type="button" className={chipClass(fmt === "all")} aria-pressed={fmt === "all"} onClick={() => setFmt("all")}>All formats</button>
            {FORMATS.map((f) => <button key={f} type="button" className={chipClass(fmt === f)} aria-pressed={fmt === f} onClick={() => setFmt(f)}>{PLURAL[f]}</button>)}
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
                      <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: p.colour }}><PillarGlyph id={n.pillar} />{n.format} · {p.short}</span>
                      <span className="font-serif text-[22px] leading-tight">{n.title}</span>
                      {n.stand && <span className="text-sm leading-normal text-ink2">{n.stand}</span>}
                      <span className="text-xs text-muted">{n.self ? "You" : MEMBERS.find((m) => m.id === n.by)?.name} · {dayMonth(n.date)}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          {cur && <Reader n={cur} flagged={flagged.includes(cur.id)} onFlag={() => { flag(cur.id); say("Thank you. The editor will take a look."); }} />}
        </div>
      )}
    </main>
  );
}

function Reader({ n, flagged, onFlag }: { n: SharedNote & { self?: boolean; img?: string }; flagged: boolean; onFlag: () => void }) {
  const p = pillarOf(n.pillar);
  const m = MEMBERS.find((x) => x.id === n.by);
  const name = n.self ? "You" : m?.name ?? "";
  const src = sourceOf(n.workId);
  return (
    <article className="flex min-w-0 flex-col gap-4 border border-line border-t-4 p-6 sm:p-10 lg:sticky lg:top-24" style={{ borderTopColor: p.colour, background: p.tint }}>
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: p.colour }}><PillarGlyph id={n.pillar} />{n.format} · {p.name}</div>
      <h2 className="font-serif text-[clamp(28px,3vw,38px)] font-normal leading-[1.1]">{n.title}</h2>
      {n.stand && <p className="font-serif text-lg italic text-ink2">{n.stand}</p>}
      <div className="text-[13px] text-muted">
        {m ? <Link href={`/members/${m.id}`} className="text-ink2 underline-offset-4 hover:underline">{name}</Link> : name}
        {m && <> · {m.role}</>}
        {src && <> · after <Link href={src.href} className="text-ink2 underline-offset-4 hover:underline">“{src.title}”</Link></>} · {fullDate(n.date)}
      </div>
      {n.format === "Sketch" && (
        <div className="border border-line bg-card px-5 pb-3 pt-5">
          {n.img ? (/* eslint-disable-next-line @next/next/no-img-element */ <img src={n.img} alt={n.title} className="mx-auto max-h-80 object-contain" />)
            : <div className="grid gap-3 sm:grid-cols-2">{(n.plates ?? ["Plate"]).map((pl) => <div key={pl} className="plate flex aspect-[4/3] items-end p-2 font-mono text-[10px] text-muted">{pl}</div>)}</div>}
        </div>
      )}
      {n.format === "Voice Note" && (
        <>
          <div className="flex items-center gap-3 border border-line bg-card px-3.5 py-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-ink pl-0.5 text-[11px]" aria-hidden="true">▶</span>
            <span className="h-0.5 flex-1 bg-line" /><span className="text-xs text-muted">{n.dur ?? ""}</span>
          </div>
          <div className="kicker">Transcribed</div>
        </>
      )}
      <div data-cite="" data-cite-source={n.title} data-cite-author={name} data-cite-href={`/commons?note=${n.id}`} data-cite-self={n.self ? "true" : undefined}
        className={`pretty whitespace-pre-line font-serif text-[18px] leading-[1.7] text-poem ${n.format === "Poem" ? "text-center" : ""}`}>
        {n.body}
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4 text-[13px]">
        <span className="max-w-xs text-muted">Highlight any passage to cite it. {name === "You" ? "This is your own note." : `${name} is told privately, never publicly.`}</span>
        <span className="flex flex-wrap gap-4">
          {m && <Link href={`/members/${m.id}`} className="text-green hover:text-ink">Visit {m.name.split(" ")[0]}’s shared notes →</Link>}
          {!n.self && <button type="button" onClick={onFlag} disabled={flagged} className="text-muted underline underline-offset-4 hover:text-ink disabled:no-underline">{flagged ? "Flagged · thank you" : "Flag this note"}</button>}
        </span>
      </div>
    </article>
  );
}

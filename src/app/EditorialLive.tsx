"use client";
// Parts of the Editorial page that follow the Curator's Bench: the dates line, "Coming next" and the Community Margin.
import { count } from "@/lib/counter";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Motif, PILLAR_MOTIF } from "@/components/Motifs";
import { PillarGlyph } from "@/components/ui";
import { Kicker, SectionBar, btn } from "@/components/ui";
import { useBench } from "@/lib/bench";
import { useStudio } from "@/lib/studio";
import { InlineMedia, PreviewButton, useMedia, VideoPlayer } from "@/components/Embed";
import { Card } from "@/components/Card";
import FrameLabel from "@/components/FrameLabel";
import { ISSUE_ANSWERS, MEMBERS, RUNNING, SHARED, currentChapter, currentWeek, dayMonth, endOf, fullDate, pillarOf, worksOfEditorial, WORKS, done } from "@/lib/content";

export function DatesLine({ issue }: { issue: number }) {
  const b = useBench();
  const s = b.edSettings(RUNNING.id);
  const e = { ...RUNNING, weeks: s.weeks };
  const ch = currentChapter(e);
  return (
    <p className="mb-6 text-[12.5px] text-ink2">
      <span className="kicker mr-1">Issue {issue} · This Issue’s Editorial</span> · Running {dayMonth(e.start, true)} – {fullDate(endOf(e))} · {e.weeks} weeks · now in week {currentWeek(e)}, chapter {ch.n} of {e.chapters.length}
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
            <div className="text-xs font-medium text-green">{done(n!.format)} · {pillarOf(n!.pillar).short}</div>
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
      <span className="pointer-events-none absolute right-3 top-3 z-10 hidden bg-green px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-paper sm:right-4 sm:top-4 sm:block">The Doorway · 3 min</span>
      <VideoPlayer m={m} />
    </div>
  );
}

/** The issue's works across the page: about four at a time, looping round with arrows or a swipe.
 *  It never moves by itself and never loads more. A tile takes you down to that work in the chapters. */
export function IssueStrip() {
  const works = worksOfEditorial(RUNNING);
  const nowIds = new Set(currentChapter(RUNNING).works);
  const n = works.length;
  const [start, setStart] = useState(0);
  const [per, setPer] = useState(4);
  const touch = useRef<number | null>(null);
  useEffect(() => {
    const fit = () => setPer(window.innerWidth < 640 ? 2 : window.innerWidth < 1024 ? 3 : 4);
    fit(); window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  const loops = n > per;
  const shown = loops ? Array.from({ length: per }, (_, k) => works[(start + k) % n]) : works;
  const move = (d: number) => setStart((s) => (s + d + n) % n);
  const go = (id: string) => {
    const el = document.getElementById(`work-${id}`);
    if (!el) return;
    const calm = document.documentElement.dataset.mode !== "vibrant" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    el.style.boxShadow = `0 0 0 3px ${pillarOf(works.find((w) => w.id === id)!.pillar).colour}`;
    window.setTimeout(() => { el.style.boxShadow = ""; }, 1800);
  };
  return (
    <section aria-label="This issue’s works" className="mb-20">
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <span className="text-xs text-muted">{new Set(works.map((w) => w.pillar)).size} pillars, one topic</span>
        {loops && (
          <span className="flex gap-2">
            <button type="button" onClick={() => move(-1)} aria-label="Previous works" className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card hover:border-ink">‹</button>
            <button type="button" onClick={() => move(1)} aria-label="Next works" className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card hover:border-ink">›</button>
          </span>
        )}
      </div>
      <ul className="grid gap-3" style={{ gridTemplateColumns: `repeat(${Math.min(per, n)}, minmax(0, 1fr))` }}
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { if (touch.current === null) return; const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 40 && loops) move(dx < 0 ? 1 : -1); touch.current = null; }}>
        {shown.map((w) => {
          const p = pillarOf(w.pillar);
          return (
            <li key={w.id}>
              <button type="button" onClick={() => go(w.id)} className="group flex w-full flex-col overflow-hidden border border-line text-left hover:border-ink"
                aria-label={`${p.name}: ${w.title}. Go to it in the chapters.`}>
                <span className="plate relative flex aspect-[16/7] w-full items-center justify-center" style={{ backgroundColor: "#FBF9F3" }}>
                  {nowIds.has(w.id) && <span className="absolute left-2 top-2 z-10 bg-green px-2 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-paper">Now reading</span>}
                  {w.video ? (
                    <span className="stripes absolute inset-0 flex items-center justify-center">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] border-paper pl-0.5 text-sm text-paper" aria-hidden="true">▶</span>
                    </span>
                  ) : <Motif name={PILLAR_MOTIF[w.pillar]} accent={w.pillar} strength={2.6} background={false} className="absolute left-1/2 top-1/2 h-[78%] w-auto -translate-x-1/2 -translate-y-1/2" />}
                </span>
                <span className="tint-bg flex h-[78px] flex-col gap-1 px-3 pb-2.5 pt-2" style={{ ["--t" as string]: p.tint, ["--c" as string]: p.colour }}>
                  <span className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em]" style={{ color: p.colour }}><PillarGlyph id={w.pillar} size={9} />{p.short}</span>
                  <span className="line-clamp-2 font-serif text-[15px] leading-snug group-hover:underline group-hover:underline-offset-4" title={w.title}>{w.title}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** A chapter's works (owner, 30 Nov 2026). One work: the same card shown large.
 *  Two on a laptop: side by side. Three or more on a laptop, or two or more on a phone: a carousel
 *  (two at a time on a laptop, one at a time with the next peeking in on a phone), arrows, swipe, "1 of n". */
export function ChapterWorks({ ids }: { ids: string[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const [perView, setPerView] = useState(1);
  const n = ids.length;
  const card = (id: string, large = false) => {
    const w = WORKS[id];
    return (
      <div id={`work-${id}`} className={`${large ? "" : "h-full "}scroll-mt-28 transition-shadow`}>
        <Card href={`/work/${id}?via=topic`} pillar={w.pillar} kicker={pillarOf(w.pillar).short} large={large}
          title={w.title} meta={`${w.by} · ${w.video ? `${w.video.mins} min` : w.length}`} overlay={<PreviewButton id={id} />}
          picture={<InlineMedia id={id} tile={!large} />} summary={w.mechanism}><span className="mt-1"><FrameLabel id={id} /></span></Card>
      </div>
    );
  };
  useEffect(() => {
    const el = track.current; if (!el) return;
    const read = () => {
      const first = el.firstElementChild as HTMLElement | null;
      if (!first) return;
      const step = first.offsetWidth + 16;
      setPerView(Math.max(1, Math.round((el.clientWidth + 16) / step)));
      setAt(Math.round(el.scrollLeft / step));
    };
    read();
    el.addEventListener("scroll", read, { passive: true }); window.addEventListener("resize", read);
    return () => { el.removeEventListener("scroll", read); window.removeEventListener("resize", read); };
  }, []);
  if (n === 1) return card(ids[0], true);
  const last = Math.max(0, n - perView);
  const move = (d: number) => {
    const el = track.current; if (!el) return;
    const step = (el.firstElementChild as HTMLElement).offsetWidth + 16;
    const to = at + d > last ? 0 : at + d < 0 ? last : at + d; // loops round, like the strip
    const calm = document.documentElement.dataset.mode !== "vibrant" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: to * step, behavior: calm ? "auto" : "smooth" });
  };
  const carousel = last > 0;
  return (
    <div>
      {carousel && (
        <div className="mb-3 flex items-center justify-end gap-3">
          <span className="text-xs tabular-nums text-muted" aria-live="polite">{perView > 1 ? `${at + 1}–${Math.min(n, at + perView)}` : at + 1} of {n}</span>
          <button type="button" onClick={() => move(-1)} aria-label="Previous work" className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card hover:border-ink">‹</button>
          <button type="button" onClick={() => move(1)} aria-label="Next work" className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card hover:border-ink">›</button>
        </div>
      )}
      <ul ref={track} className="no-scrollbar -m-1 flex snap-x snap-mandatory gap-4 overflow-x-auto p-1">
        {ids.map((id) => <li key={id} className="w-[85%] shrink-0 snap-start sm:w-[calc(50%-8px)]">{card(id)}</li>)}
      </ul>
    </div>
  );
}

/** "Write first, then see" (owner, 4 Dec 2026): answer the issue's big question in your own words before reading
 *  anyone else's. Your answer is kept as a note in My Studio; the others' answers then open beneath it. */
export function IssueQuestion() {
  const { addNote, notes, say } = useStudio();
  const e = RUNNING;
  const KEY = "bic-answered-v1";
  const [answered, setAnswered] = useState<Record<string, string>>({});
  const [text, setText] = useState("");
  useEffect(() => { try { setAnswered(JSON.parse(localStorage.getItem(KEY) ?? "{}")); } catch { /* fine */ } }, []);
  const mineId = answered[e.id];
  const mine = notes.find((n) => n.id === mineId);
  const n = text.trim() ? text.trim().split(/\s+/).length : 0;
  const MIN = 30;
  const others = ISSUE_ANSWERS[e.id] ?? [];
  const send = () => {
    if (n < MIN) return;
    const note = addNote({ format: "Write", title: `My answer: ${e.question}`, body: text.trim(), workId: "" });
    count("answer", { item: e.id });
    const next = { ...answered, [e.id]: note.id };
    setAnswered(next); try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* fine */ }
    setText(""); say("Your answer is in your Studio. Here is what others wrote.");
  };
  return (
    <section id="issue-question" aria-labelledby="iq-h" className="scroll-mt-28 border border-line bg-sheet p-6 sm:p-8">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-3"><span className="kicker !text-green">This issue’s question · write first, then see</span><Link href="/clubs/editorial" className="text-[13px] text-green underline underline-offset-4">Read it together in the Editorial Book Club</Link></div>
      <h3 id="iq-h" className="mb-2 font-serif text-[clamp(26px,3vw,34px)] font-normal italic leading-tight text-green">{e.question}</h3>
      {!mine ? (
        <>
          <p className="mb-4 max-w-2xl text-[15px] text-ink2">Answer in your own words before you read anyone else’s. There’s no right answer; what matters is that the thinking is yours. Others’ answers open once you’ve written yours ({others.length} so far).</p>
          <label htmlFor="iq" className="sr-only">Your answer</label>
          <textarea id="iq" value={text} onChange={(ev) => setText(ev.target.value)} placeholder="What lets a thing endure? I think…" className="min-h-40 w-full resize-y border border-line bg-card px-4 py-3 font-serif text-[17px] leading-relaxed" />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <span className={`text-[13px] tabular-nums ${n >= MIN ? "text-green" : "text-muted"}`}>{n} of at least {MIN} words</span>
            <button type="button" className={btn.primary} disabled={n < MIN} onClick={send}>Keep my answer and see others</button>
          </div>
        </>
      ) : (
        <>
          <div className="mb-6 border-l-4 border-green bg-card px-5 py-4">
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-green">Your answer · private, in your Studio</div>
            <p className="whitespace-pre-line font-serif text-[17px] leading-relaxed">{mine.body}</p>
            <Link href={`/studio?note=${encodeURIComponent(mine.id)}`} className="mt-2 inline-block text-[13px] text-green underline underline-offset-4">Open it in My Studio</Link>
          </div>
          <div className="kicker mb-3">What others wrote</div>
          <div className="grid gap-4 md:grid-cols-2">
            {others.map((a) => { const m = MEMBERS.find((x) => x.id === a.by); return (
              <figure key={a.by} className="border border-line bg-card p-5">
                <blockquote className="font-serif text-[16px] leading-relaxed text-ink2">{a.text}</blockquote>
                <figcaption className="mt-3 text-[13px] text-muted">{m ? <Link href={`/members/${m.id}`} className="underline underline-offset-4">{m.name}</Link> : "A member"} · {dayMonth(a.date)}</figcaption>
              </figure>
            ); })}
          </div>
        </>
      )}
    </section>
  );
}

"use client";
// Your commonplace book as a printed book (owner, 4 Dec 2026): your notes laid out like a small book, by pillar or by
// issue, with sketches, voice-note transcripts and the passages you cited. "Save as PDF" uses the browser's own
// printing, so it keeps the site's typefaces and works on any device. Nothing leaves this browser.
import Link from "next/link";
import { useMemo, useState } from "react";
import { Mark } from "@/components/Logo";
import { COVER_COLOURS, OpenSpread, TurningBook, type BookFacts } from "@/components/BookShowcase";
import { btn, chipClass } from "@/components/ui";
import { EDITORIALS, PILLARS, dayMonth, done, fullDate, pillarOf, sourceOf, type Note, type PillarId } from "@/lib/content";
import { pillarOfNote, useStudio } from "@/lib/studio";

type By = "pillar" | "issue" | "date";

export default function BookView() {
  const { notes, citations, ready } = useStudio();
  const [by, setBy] = useState<By>("pillar");
  const [name, setName] = useState("");
  const [withCites, setWithCites] = useState(true);
  const sorted = [...notes].sort((a, b) => a.date.localeCompare(b.date));
  const parts = useMemo(() => {
    if (by === "date") return [{ key: "all", title: "In the order you wrote them", notes: sorted }];
    if (by === "pillar") return [...PILLARS.map((p) => ({ key: p.id, title: p.name, colour: p.colour, notes: sorted.filter((n) => pillarOfNote(n) === p.id) })),
      { key: "free", title: "Free-standing notes", notes: sorted.filter((n) => !pillarOfNote(n)) }].filter((x) => x.notes.length);
    const issueOf = (n: Note) => { const s = sourceOf(n.workId); return s ? EDITORIALS.find((e) => e.id === s.topicId) : undefined; };
    return [...EDITORIALS.map((e) => ({ key: e.id, title: `Issue ${e.issue}: ${e.title}`, notes: sorted.filter((n) => issueOf(n)?.id === e.id) })),
      { key: "other", title: "Beyond the issues", notes: sorted.filter((n) => !issueOf(n)) }].filter((x) => x.notes.length);
  }, [by, notes]); // eslint-disable-line react-hooks/exhaustive-deps
  const span = sorted.length ? `${fullDate(sorted[0].date)} to ${fullDate(sorted[sorted.length - 1].date)}` : "";
  const pillarsCount = new Set(notes.map(pillarOfNote).filter(Boolean)).size;
  const title = name.trim() ? `${name.trim()}’s notes` : "My notes";
  const words = notes.reduce((t, n) => t + (n.body?.split(/\s+/).length ?? 0) + (n.img ? 300 : 0), 0);
  const pages = notes.length ? 2 + parts.length + Math.ceil(words / 380) + (withCites && citations.length ? 1 + Math.ceil(citations.length / 5) : 0) : 0;
  const pick = [...sorted].reverse().find((n) => !n.img && (n.body?.length ?? 0) > 120) ?? sorted[sorted.length - 1];
  const pickPillar = pick ? pillarOfNote(pick) : undefined;
  const facts: BookFacts = {
    title, name, notes: notes.length, pillars: pillarsCount, span, pages, cites: withCites ? citations.length : 0,
    parts: [...parts.map((p) => ({ title: p.title, count: p.notes.length })), ...(withCites && citations.length ? [{ title: "Passages I kept", count: citations.length }] : [])],
    sample: pick ? { kicker: `${done(pick.format)} · ${dayMonth(pick.date)}`, title: pick.title, body: pick.format === "Voice Note" ? `Transcript: ${pick.body}` : pick.body, source: sourceOf(pick.workId)?.title, colour: pickPillar ? pillarOf(pickPillar as PillarId).colour : "#63625D", poem: pick.format === "Poem" } : undefined,
    year: String(new Date().getFullYear()), colours: COVER_COLOURS, empty: !notes.length,
  };

  return (
    <main className="mx-auto max-w-[820px] px-4 pb-24 pt-10 sm:px-8 print:max-w-none print:p-0">
      <section className="mb-14 print:hidden" aria-labelledby="book-h">
        <Link href="/studio" className="text-[13px] text-muted hover:text-ink">← Back to My Studio</Link>
        <div className="mt-6 grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <div className="kicker mb-3">Your commonplace book</div>
            <h1 id="book-h" className="font-serif text-[clamp(34px,5vw,48px)] font-normal leading-[1.05] tracking-[-0.01em]">Everything you’ve written, bound as a book.</h1>
            <p className="mt-4 text-[16px] leading-relaxed text-ink2">Your notes, poems, sketches and voice-note transcripts, set in proper type with a cover, a contents page and a part for each pillar. Keep it on your shelf, give it to someone, or read it back in a year and see how your thinking has moved.</p>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-[14px]" data-testid="book-facts">
              <li><div className="kicker">Size</div>A4, portrait</li>
              <li><div className="kicker">Pages</div>{notes.length ? `About ${pages}` : "Grows with your notes"}</li>
              <li><div className="kicker">Inside</div>Contents, {parts.length || "a"} {parts.length === 1 ? "part" : "parts"}{withCites && citations.length ? ", kept passages" : ""}</li>
              <li><div className="kicker">Cost</div>Free. You print it.</li>
            </ul>
          </div>
          <TurningBook f={facts} />
        </div>
        <div className="mt-12">
          <div className="kicker mb-2 text-center">Inside the book</div>
          <p className="mx-auto mb-8 max-w-md text-center text-[14px] text-ink2">{notes.length ? "Your contents page, and one of your own notes, as they will print." : "This is how your contents page and your notes will be set."}</p>
          <OpenSpread f={facts} />
        </div>
      </section>

      <div className="mb-8 flex flex-col gap-4 border border-line bg-sheet p-5 print:hidden">
        <h2 className="font-serif text-2xl font-normal">Make your copy</h2>
        <p className="text-[15px] text-ink2">Choose how it’s arranged, then press <strong>Save as PDF</strong> and pick “Save as PDF” as the printer. Print it at home or take the file to any print shop. It never leaves this device.</p>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Arrange by">
          <span className="text-xs text-muted">Arrange by</span>
          {([["pillar", "Pillar"], ["issue", "Issue"], ["date", "Date"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={by === k} className={chipClass(by === k)} onClick={() => setBy(k)}>{l}</button>)}
          <label className="ml-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={withCites} onChange={(e) => setWithCites(e.target.checked)} className="h-4 w-4 accent-[#1B4332]" />Include passages I cited</label>
        </div>
        <label className="flex max-w-sm flex-col gap-1 text-xs font-medium text-ink2">Your name on the cover (optional)
          <input className="min-h-10 border border-line bg-card px-3 text-sm" value={name} onChange={(e) => setName(e.target.value)} placeholder="for example Daniel" /></label>
        <button type="button" className={`${btn.primary} self-start`} onClick={() => window.print()} disabled={!notes.length}>Save as PDF</button>
      </div>

      {ready && !notes.length && <p className="font-serif text-lg italic text-muted">Your Studio is empty. Write a note first, and your book will begin. <Link href="/studio" className="not-italic text-green underline underline-offset-4">Go to My Studio</Link></p>}
      {notes.length > 0 && <div className="kicker mb-4 print:hidden">Every page, as it will print</div>}

      {notes.length > 0 && (
        <article className="font-serif text-ink">
          {/* Cover */}
          <section className="flex min-h-[70vh] flex-col justify-between border border-line p-10 print:min-h-[250mm] print:border-0">
            <Mark size={44} />
            <div>
              <div className="mb-4 font-sans text-xs uppercase tracking-[0.2em] text-muted">A commonplace book</div>
              <h2 className="text-[clamp(40px,7vw,64px)] font-normal leading-[1.02] tracking-[-0.02em]">{title}</h2>
              <p className="mt-4 text-xl italic text-ink2">{notes.length} notes across {pillarsCount} {pillarsCount === 1 ? "pillar" : "pillars"}, {span}.</p>
            </div>
            <div className="font-sans text-xs text-muted">Kept in Best in Class · A civil medium</div>
          </section>

          {/* Contents */}
          <section className="book-break mt-16 print:mt-0">
            <h3 className="mb-6 font-sans text-xs uppercase tracking-[0.2em] text-muted">Contents</h3>
            <ol className="flex flex-col gap-2 text-xl">
              {parts.map((p, i) => <li key={p.key} className="flex justify-between gap-4 border-b border-line pb-2"><span>{i + 1}. {p.title}</span><span className="font-sans text-sm text-muted">{p.notes.length} {p.notes.length === 1 ? "note" : "notes"}</span></li>)}
              {withCites && citations.length > 0 && <li className="flex justify-between gap-4 border-b border-line pb-2"><span>{parts.length + 1}. Passages I kept</span><span className="font-sans text-sm text-muted">{citations.length}</span></li>}
            </ol>
          </section>

          {parts.map((part, i) => (
            <section key={part.key} className="book-break mt-16 print:mt-0">
              <div className="mb-8 border-b-2 pb-3" style={{ borderColor: "colour" in part ? (part.colour as string) : "#1A1A18" }}>
                <div className="font-sans text-xs uppercase tracking-[0.2em] text-muted">Part {i + 1}</div>
                <h3 className="text-4xl font-normal">{part.title}</h3>
              </div>
              {part.notes.map((n) => { const src = sourceOf(n.workId); const pid = pillarOfNote(n); return (
                <div key={n.id} className="book-keep mb-10">
                  <div className="mb-1 font-sans text-[11px] uppercase tracking-[0.14em]" style={{ color: pid ? pillarOf(pid as PillarId).colour : "#63625D" }}>{done(n.format)} · {dayMonth(n.date)}{n.stamp ? ` · at ${n.stamp}` : ""}</div>
                  <h4 className="mb-2 text-2xl font-normal leading-snug">{n.title}</h4>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {n.img && <img src={n.img} alt={n.body} className="my-3 max-h-[110mm] w-auto max-w-full border border-line object-contain" />}
                  <p className={`whitespace-pre-line text-[17px] leading-[1.7] ${n.format === "Poem" ? "pl-6 italic" : ""}`}>{n.format === "Voice Note" ? `Transcript: ${n.body}` : n.body}</p>
                  {src && <p className="mt-2 font-sans text-xs text-muted">In response to “{src.title}”</p>}
                </div>
              ); })}
            </section>
          ))}

          {withCites && citations.length > 0 && (
            <section className="book-break mt-16 print:mt-0">
              <div className="mb-8 border-b-2 border-ink pb-3"><div className="font-sans text-xs uppercase tracking-[0.2em] text-muted">Part {parts.length + 1}</div><h3 className="text-4xl font-normal">Passages I kept</h3></div>
              {citations.map((c) => (
                <figure key={c.id} className="book-keep mb-8 border-l-2 border-line pl-5">
                  <blockquote className="text-[18px] italic leading-relaxed">“{c.passage}”</blockquote>
                  <figcaption className="mt-1 font-sans text-xs text-muted">{c.author} · {c.source}</figcaption>
                  {c.note && <p className="mt-2 text-[16px] text-ink2">{c.note}</p>}
                </figure>
              ))}
            </section>
          )}
        </article>
      )}
    </main>
  );
}

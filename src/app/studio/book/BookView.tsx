"use client";
// Your commonplace book as a printed book (owner, 4 Dec 2026): your notes laid out like a small book, by pillar or by
// issue, with sketches, voice-note transcripts and the passages you cited. "Save as PDF" uses the browser's own
// printing, so it keeps the site's typefaces and works on any device. Nothing leaves this browser.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Mark } from "@/components/Logo";
import { COVER_COLOURS, OpenSpread, TurningBook, type BookFacts } from "@/components/BookShowcase";
import { btn, chipClass } from "@/components/ui";
import { EDITORIALS, PILLARS, dayMonth, done, fullDate, pillarOf, sourceOf, type Note, type PillarId } from "@/lib/content";
import { pillarOfNote, useStudio } from "@/lib/studio";
import { BINDINGS, SIZES, estimate, pagesFor, pounds, type BindingId, type SizeId } from "@/lib/print";

type By = "pillar" | "issue" | "date";
const ORDER_KEY = "bic-book-order-v1";

export default function BookView() {
  const { notes, citations, ready } = useStudio();
  const [by, setBy] = useState<By>("pillar");
  const [name, setName] = useState("");
  const [withCites, setWithCites] = useState(true);
  const [orders, setOrders] = useState<Partial<Record<By, string[]>>>({});
  const [size, setSize] = useState<SizeId>("a5");
  const [binding, setBinding] = useState<BindingId>("hardback");
  useEffect(() => { try { const r = localStorage.getItem(ORDER_KEY); if (r) setOrders(JSON.parse(r)); } catch { /* fine */ } }, []);
  const saveOrder = (next: string[] | undefined) => setOrders((o) => { const n = { ...o, [by]: next }; if (!next) delete n[by]; try { localStorage.setItem(ORDER_KEY, JSON.stringify(n)); } catch { /* fine */ } return n; });
  const sorted = [...notes].sort((a, b) => a.date.localeCompare(b.date));
  const natural = useMemo(() => {
    if (by === "date") return [{ key: "all", title: "In the order you wrote them", notes: sorted }];
    if (by === "pillar") return [...PILLARS.map((p) => ({ key: p.id, title: p.name, colour: p.colour, notes: sorted.filter((n) => pillarOfNote(n) === p.id) })),
      { key: "free", title: "Free-standing notes", notes: sorted.filter((n) => !pillarOfNote(n)) }].filter((x) => x.notes.length);
    const issueOf = (n: Note) => { const s = sourceOf(n.workId); return s ? EDITORIALS.find((e) => e.id === s.topicId) : undefined; };
    return [...EDITORIALS.map((e) => ({ key: e.id, title: `Issue ${e.issue}: ${e.title}`, notes: sorted.filter((n) => issueOf(n)?.id === e.id) })),
      { key: "other", title: "Beyond the issues", notes: sorted.filter((n) => !issueOf(n)) }].filter((x) => x.notes.length);
  }, [by, notes]); // eslint-disable-line react-hooks/exhaustive-deps
  const parts = useMemo(() => {
    const o = orders[by]; if (!o) return natural;
    const at = (k: string) => { const i = o.indexOf(k); return i < 0 ? 999 : i; };
    return [...natural].sort((a, b) => at(a.key) - at(b.key));
  }, [natural, orders, by]);
  const move = (i: number, d: -1 | 1) => { const keys = parts.map((p) => p.key); const j = i + d; if (j < 0 || j >= keys.length) return; [keys[i], keys[j]] = [keys[j], keys[i]]; saveOrder(keys); };
  const span = sorted.length ? `${fullDate(sorted[0].date)} to ${fullDate(sorted[sorted.length - 1].date)}` : "";
  const pillarsCount = new Set(notes.map(pillarOfNote).filter(Boolean)).size;
  const title = name.trim() ? `${name.trim()}’s notes` : "My notes";
  const words = notes.reduce((t, n) => t + (n.body?.split(/\s+/).length ?? 0), 0);
  const images = notes.filter((n) => n.img).length;
  const cites = withCites ? citations.length : 0;
  const pages = notes.length ? pagesFor("a4", "paperback", words, images, parts.length, cites) : 0;
  const printPages = pagesFor(size, binding, words, images, parts.length || 1, cites);
  const price = estimate(size, binding, printPages);
  const sizeInfo = SIZES.find((x) => x.id === size)!;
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
              <li><div className="kicker">Size</div>{sizeInfo.name}, {binding}</li>
              <li><div className="kicker">Pages</div>{notes.length ? `About ${printPages}` : "Grows with your notes"}</li>
              <li><div className="kicker">Inside</div>Contents, {parts.length || "a"} {parts.length === 1 ? "part" : "parts"}{withCites && citations.length ? ", kept passages" : ""}</li>
              <li><div className="kicker">Cost</div>Free to print yourself, or printed for you from {pounds(price.total)}</li>
            </ul>
          </div>
          <TurningBook f={{ ...facts, pages: printPages }} binding={binding} ratio={sizeInfo.ratio} />
        </div>
        <div className="mt-12">
          <div className="kicker mb-2 text-center">Inside the book</div>
          <p className="mx-auto mb-8 max-w-md text-center text-[14px] text-ink2">{notes.length ? "Your contents page, and one of your own notes, as they will print." : "This is how your contents page and your notes will be set."}</p>
          <OpenSpread f={facts} />
        </div>

        <div className="mt-14 border border-line bg-card p-5 sm:p-7" data-testid="print-order">
          <div className="kicker mb-2">Printed for you</div>
          <h2 className="font-serif text-[28px] font-normal leading-tight">Order a printed, bound copy</h2>
          <p className="mt-2 max-w-xl text-[15px] text-ink2">Professionally printed and bound, then posted to your door. The price depends on the size, the binding and how many pages your notes fill. The book above changes as you choose.</p>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="flex flex-col gap-2" role="radiogroup" aria-label="Binding">
              <span className="text-xs font-medium text-ink2">Binding</span>
              {BINDINGS.map((x) => <button key={x.id} type="button" role="radio" aria-checked={binding === x.id} data-testid={`print-binding-${x.id}`} onClick={() => setBinding(x.id)} className={`flex min-h-12 items-center justify-between gap-3 border px-4 py-2 text-left ${binding === x.id ? "border-green bg-wash" : "border-line bg-card hover:bg-hover"}`}><span><span className="block text-[15px] font-medium">{x.name}</span><span className="block text-[13px] text-muted">{x.note}</span></span><span className="text-[13px] text-ink2">{pounds(estimate(size, x.id, pagesFor(size, x.id, words, images, parts.length || 1, cites)).total)}</span></button>)}
            </div>
            <div className="flex flex-col gap-2" role="radiogroup" aria-label="Size">
              <span className="text-xs font-medium text-ink2">Size</span>
              <div className="grid grid-cols-2 gap-2">
                {SIZES.map((x) => <button key={x.id} type="button" role="radio" aria-checked={size === x.id} data-testid={`print-size-${x.id}`} onClick={() => setSize(x.id)} className={`flex min-h-12 flex-col justify-center border px-3 py-2 text-left ${size === x.id ? "border-green bg-wash" : "border-line bg-card hover:bg-hover"}`}><span className="text-[15px] font-medium">{x.name}</span><span className="text-[12px] text-muted">{x.mm}</span><span className="text-[12px] text-muted">{x.note}</span></button>)}
              </div>
            </div>
          </div>
          <div className="mt-6 flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-end sm:justify-between">
            <dl className="grid grid-cols-[auto_auto] gap-x-6 gap-y-1 text-[14px]" data-testid="print-price">
              <dt className="text-muted">Your book</dt><dd>{sizeInfo.name} {binding}, about {printPages} pages</dd>
              <dt className="text-muted">Printing and binding</dt><dd>{pounds(price.print)}</dd>
              <dt className="text-muted">UK postage</dt><dd>{pounds(price.postage)}</dd>
              <dt className="font-medium">Estimated total</dt><dd className="font-serif text-2xl" data-testid="print-total">{pounds(price.total)}</dd>
            </dl>
            <div className="flex flex-col items-start gap-1 sm:items-end">
              <button type="button" className={`${btn.primary} cursor-not-allowed opacity-50`} disabled aria-describedby="print-soon">Order a printed copy</button>
              <span id="print-soon" className="text-[12px] text-muted">Coming soon. Prices are estimates until ordering opens.</span>
            </div>
          </div>
          <p className="mt-4 text-[12px] text-muted">Includes a small amount that helps keep Best in Class free of adverts. Printed and posted by our print partner, Lulu.</p>
        </div>
      </section>

      <div className="mb-8 flex flex-col gap-4 border border-line bg-sheet p-5 print:hidden">
        <h2 className="font-serif text-2xl font-normal">Make your copy</h2>
        <p className="text-[15px] text-ink2">Choose how it’s arranged, then press <strong>Save as PDF</strong> and pick “Save as PDF” as the printer. Print it at home, take the file to any print shop, or order a bound copy above. It never leaves this device.</p>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Arrange by">
          <span className="text-xs text-muted">Arrange by</span>
          {([["pillar", "Pillar"], ["issue", "Issue"], ["date", "Date"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={by === k} className={chipClass(by === k)} onClick={() => setBy(k)}>{l}</button>)}
          <label className="ml-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={withCites} onChange={(e) => setWithCites(e.target.checked)} className="h-4 w-4 accent-[#1B4332]" />Include passages I cited</label>
        </div>
        {parts.length > 1 && (
          <div className="flex flex-col gap-2" data-testid="chapter-order">
            <div className="flex items-baseline justify-between gap-3"><span className="text-xs font-medium text-ink2">Chapter order</span>{orders[by] && <button type="button" className={`${btn.quiet} text-xs`} onClick={() => saveOrder(undefined)}>Reset the order</button>}</div>
            <ol className="flex flex-col border border-line bg-card">
              {parts.map((p, i) => (
                <li key={p.key} className="flex items-center gap-2 border-b border-line px-3 py-1.5 last:border-b-0" data-testid={`chapter-${p.key}`}>
                  <span className="w-6 font-serif text-muted">{i + 1}.</span>
                  <span className="min-w-0 flex-1 truncate text-[15px]">{p.title}</span>
                  <span className="hidden text-xs text-muted sm:inline">{p.notes.length} {p.notes.length === 1 ? "note" : "notes"}</span>
                  <button type="button" aria-label={`Move “${p.title}” up`} data-testid={`chapter-up-${p.key}`} disabled={i === 0} onClick={() => move(i, -1)} className="flex h-10 w-10 items-center justify-center border border-line text-ink2 hover:bg-hover disabled:opacity-30">▲</button>
                  <button type="button" aria-label={`Move “${p.title}” down`} data-testid={`chapter-down-${p.key}`} disabled={i === parts.length - 1} onClick={() => move(i, 1)} className="flex h-10 w-10 items-center justify-center border border-line text-ink2 hover:bg-hover disabled:opacity-30">▼</button>
                </li>
              ))}
            </ol>
            {withCites && citations.length > 0 && <span className="text-xs text-muted">“Passages I kept” always comes last.</span>}
          </div>
        )}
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

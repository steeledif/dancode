"use client";
// Your commonplace book as a printed book (owner, 4 Dec 2026). The person is the editor of their own book: what goes
// in (a date range, whole chapters or single notes out, sketches and kept passages in or out), the order of chapters,
// and a few ways to make it theirs (cover colour, title and subtitle, a dedication, an opening quote, a foreword, a line
// for the back cover, colour bands on chapter headings, small dividers), all in brand colours so every book looks well
// made. "Save as PDF" uses the browser's own printing; a printed copy is ordered from Lulu (coming soon). Kept in this
// browser until accounts exist.
import { count } from "@/lib/counter";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Mark } from "@/components/Logo";
import { COVERS, COVER_COLOURS, TurningBook, type BookFacts } from "@/components/BookShowcase";
import LiveBook, { type LiveBookData } from "@/components/LiveBook";
import { btn, chipClass } from "@/components/ui";
import { EDITORIALS, PILLARS, dayMonth, done, fullDate, pillarOf, sourceOf, type Note, type PillarId } from "@/lib/content";
import { pillarOfNote, topicOfNote, useStudio } from "@/lib/studio";
import { BINDINGS, SIZES, estimate, pagesFor, pounds, type BindingId, type SizeId } from "@/lib/print";

type By = "pillar" | "topic" | "issue" | "date" | "own";
/** The author's own chapters: their names and order, and which chapter each note sits in (anything new waits in Unsorted). */
type Own = { chapters: { id: string; title: string }[]; place: Record<string, string> };
type Part = { key: string; title: string; colour?: string; notes: Note[] };
type Ornament = "none" | "rule" | "star" | "leaf";
type Settings = {
  by: By; order: Partial<Record<By, string[]>>; noteOrder: Record<string, string[]>; own: Own | null; name: string; withCites: boolean;
  from: string; to: string; skipParts: string[]; skipNotes: string[]; sketches: boolean;
  cover: string; subtitle: string; dedication: string; epigraph: string; epigraphBy: string; foreword: string; backLine: string;
  bands: "pillar" | "one" | "none"; bandColour: string; bandFor: Record<string, string>; ornament: Ornament;
};
const KEY = "bic-book-v2";
const START: Settings = {
  by: "pillar", order: {}, noteOrder: {}, own: null, name: "", withCites: true, from: "", to: "", skipParts: [], skipNotes: [], sketches: true,
  cover: "forest", subtitle: "", dedication: "", epigraph: "", epigraphBy: "", foreword: "", backLine: "", bands: "pillar", bandColour: "#1B4332", bandFor: {}, ornament: "rule",
};
/** Brand colours for chapter bands: the house colours and the six pillar colours. */
const SWATCHES = [{ c: "#1B4332", n: "Forest green" }, { c: "#9A3412", n: "Sienna" }, { c: "#B08D3C", n: "Gold" }, { c: "#18181B", n: "Ink" }, ...PILLARS.map((p) => ({ c: p.colour, n: p.short }))];
const ORNAMENTS: { id: Ornament; label: string; mark: string }[] = [{ id: "none", label: "None", mark: "" }, { id: "rule", label: "Short line", mark: "—" }, { id: "star", label: "Three stars", mark: "⁂" }, { id: "leaf", label: "Leaf", mark: "❧" }];

function useBookSettings() {
  const [s, setS] = useState<Settings>(START);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const r = localStorage.getItem(KEY);
      if (r) setS({ ...START, ...JSON.parse(r) });
      else { const old = localStorage.getItem("bic-book-order-v1"); if (old) setS({ ...START, order: JSON.parse(old) }); }
    } catch { /* fine */ }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* fine */ } }, [s, ready]);
  return [s, (p: Partial<Settings>) => setS((x) => ({ ...x, ...p })), () => setS(START)] as const;
}

const input = "min-h-10 border border-line bg-card px-3 text-sm";
const label = "flex flex-col gap-1 text-xs font-medium text-ink2";
const today = () => new Date().toISOString().slice(0, 10);
const yearsAgo = (n: number) => { const d = new Date(); d.setFullYear(d.getFullYear() - n); return d.toISOString().slice(0, 10); };

function Fold({ title, hint, children, open, id }: { title: string; hint: string; children: ReactNode; open?: boolean; id: string }) {
  return (
    <details open={open} className="group border border-line bg-card" data-testid={`fold-${id}`}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3">
        <span><span className="block font-serif text-xl">{title}</span><span className="block text-[13px] text-muted">{hint}</span></span>
        <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-180">▾</span>
      </summary>
      <div className="flex flex-col gap-5 border-t border-line px-5 py-5">{children}</div>
    </details>
  );
}

export default function BookView() {
  const { notes, citations, ready } = useStudio();
  const [s, set, reset] = useBookSettings();
  const [size, setSize] = useState<SizeId>("a5");
  const [binding, setBinding] = useState<BindingId>("hardback");
  const [openPart, setOpenPart] = useState<string | null>(null);
  const by = s.by;

  // What goes in: the date range, sketches, and single notes left out.
  const sorted = [...notes].sort((a, b) => a.date.localeCompare(b.date));
  const inRange = sorted.filter((n) => (!s.from || n.date >= s.from) && (!s.to || n.date <= s.to) && (s.sketches || !n.img));
  const kept = inRange.filter((n) => !s.skipNotes.includes(n.id));
  const slug = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const autoGroups = (list: Note[], mode: Exclude<By, "own">): Part[] => {
    if (mode === "date") return [{ key: "all", title: "In the order you wrote them", notes: list }];
    if (mode === "pillar") return [...PILLARS.map((p) => ({ key: p.id as string, title: p.name, colour: p.colour as string | undefined, notes: list.filter((n) => pillarOfNote(n) === p.id) })),
      { key: "free", title: "Free-standing notes", notes: list.filter((n) => !pillarOfNote(n)) }].filter((x) => x.notes.length);
    if (mode === "topic") {
      const topic = (n: Note) => topicOfNote(n, (p) => pillarOf(p).name);
      const names = [...new Set(list.map(topic).filter((x): x is string => !!x))];
      return [...names.map((t) => { const first = list.find((n) => topic(n) === t)!; const pid = pillarOfNote(first); return { key: `t-${slug(t)}`, title: t, colour: pid ? pillarOf(pid).colour as string : undefined, notes: list.filter((n) => topic(n) === t) }; }),
        { key: "free", title: "Free-standing notes", notes: list.filter((n) => !topic(n)) }].filter((x) => x.notes.length);
    }
    const issueOf = (n: Note) => { const src = sourceOf(n.workId); return src ? EDITORIALS.find((e) => e.id === src.topicId) : undefined; };
    return [...EDITORIALS.map((e) => ({ key: e.id, title: `Issue ${e.issue}: ${e.title}`, notes: list.filter((n) => issueOf(n)?.id === e.id) })),
      { key: "other", title: "Beyond the issues", notes: list.filter((n) => !issueOf(n)) }].filter((x) => x.notes.length);
  };
  // The author's own chapters: every chapter shows (even empty, so notes can be dropped in), then Unsorted if needed.
  const ownGroups = (list: Note[], own: Own): Part[] => {
    const ids = new Set(own.chapters.map((c) => c.id));
    const home = (n: Note) => (ids.has(own.place[n.id]) ? own.place[n.id] : "unsorted");
    const out: Part[] = own.chapters.map((c) => ({ key: c.id, title: c.title.trim() || "Untitled chapter", notes: list.filter((n) => home(n) === c.id) }));
    const loose = list.filter((n) => home(n) === "unsorted");
    return loose.length ? [...out, { key: "unsorted", title: "Unsorted", notes: loose }] : out;
  };
  /** Start the author's own chapters from whatever grouping they had, so nothing has to be sorted from scratch. */
  const ownFrom = (mode: Exclude<By, "own">): Own => {
    const gs = ordered(autoGroups(sorted, mode), s.order[mode]);
    return { chapters: gs.map((g) => ({ id: `c-${g.key}`, title: g.title })), place: Object.fromEntries(gs.flatMap((g) => g.notes.map((n) => [n.id, `c-${g.key}`]))) };
  };
  const ordered = <T extends { key: string }>(xs: T[], order?: string[]) => { if (!order) return xs; const at = (k: string) => { const i = order.indexOf(k); return i < 0 ? 999 : i; }; return [...xs].sort((a, b) => at(a.key) - at(b.key)); };
  const sortNotes = (p: Part): Part => { const o = s.noteOrder[`${by}:${p.key}`]; if (!o) return p; const at = (id: string) => { const i = o.indexOf(id); return i < 0 ? 1e6 : i; }; return { ...p, notes: [...p.notes].sort((a, b) => at(a.id) - at(b.id) || a.date.localeCompare(b.date)) }; };
  const groups = (list: Note[]) => (by === "own" ? ownGroups(list, s.own ?? { chapters: [], place: {} }) : ordered(autoGroups(list, by), s.order[by])).map(sortNotes);
  const order = by === "own" ? undefined : s.order[by];
  const allParts = useMemo(() => groups(inRange), [by, notes, s.from, s.to, s.sketches, order, s.own, s.noteOrder]); // eslint-disable-line react-hooks/exhaustive-deps
  const parts = groups(kept).filter((p) => !s.skipParts.includes(p.key) && p.notes.length);
  const bookNotes = parts.flatMap((p) => p.notes);
  /** Move a chapter to a new place in the list. */
  const placeChapter = (key: string, to: number) => {
    if (key === "unsorted") return;
    if (by === "own" && s.own) { const cs = [...s.own.chapters]; const i = cs.findIndex((c) => c.id === key); if (i < 0) return; const [c] = cs.splice(i, 1); cs.splice(Math.max(0, Math.min(to, cs.length)), 0, c); set({ own: { ...s.own, chapters: cs } }); return; }
    const keys = allParts.map((p) => p.key); const i = keys.indexOf(key); if (i < 0) return; keys.splice(i, 1); keys.splice(Math.max(0, Math.min(to, keys.length)), 0, key); set({ order: { ...s.order, [by]: keys } });
  };
  const move = (i: number, d: -1 | 1) => placeChapter(allParts[i].key, i + d);
  /** Move a note within its chapter, or (own chapters only) into another chapter, before another note or at the end. */
  const placeNote = (id: string, toPart: string, before: string | null) => {
    const from = allParts.find((p) => p.notes.some((n) => n.id === id)); const target = allParts.find((p) => p.key === toPart);
    if (!from || (!target && toPart !== "unsorted")) return;
    if (from.key !== toPart && by !== "own") return;
    const list = (target?.notes ?? []).map((n) => n.id).filter((x) => x !== id);
    const at = before ? list.indexOf(before) : -1; list.splice(at < 0 ? list.length : at, 0, id);
    const noteOrder = { ...s.noteOrder, [`${by}:${toPart}`]: list };
    if (by === "own" && s.own && from.key !== toPart) { const place = { ...s.own.place }; if (toPart === "unsorted") delete place[id]; else place[id] = toPart; set({ noteOrder, own: { ...s.own, place } }); return; }
    set({ noteOrder });
  };
  const moveNote = (p: Part, j: number, d: -1 | 1) => { const k = j + d; if (k < 0 || k >= p.notes.length) return; placeNote(p.notes[j].id, p.key, d < 0 ? p.notes[k].id : p.notes[k + 1]?.id ?? null); };
  const chooseBy = (k: By) => { if (k === "own" && !s.own) set({ by: k, own: ownFrom(by === "own" ? "pillar" : by) }); else set({ by: k }); };
  const renameChapter = (id: string, title: string) => s.own && set({ own: { ...s.own, chapters: s.own.chapters.map((c) => (c.id === id ? { ...c, title } : c)) } });
  const addChapter = () => { if (!s.own) return; const id = `c-${Date.now().toString(36)}`; set({ own: { ...s.own, chapters: [...s.own.chapters, { id, title: "New chapter" }] } }); setOpenPart(id); };
  const removeChapter = (id: string) => s.own && set({ own: { chapters: s.own.chapters.filter((c) => c.id !== id), place: Object.fromEntries(Object.entries(s.own.place).filter(([, c]) => c !== id)) } });

  // Drag and drop with a finger or a mouse: hold the handle, slide, let go. Works the same on phones and computers.
  const [drag, setDrag] = useState<{ kind: "chapter" | "note"; id: string } | null>(null);
  const live = useRef({ allParts, placeChapter, placeNote, by });
  live.current = { allParts, placeChapter, placeNote, by };
  const startDrag = (e: React.PointerEvent, d: { kind: "chapter" | "note"; id: string }) => {
    e.preventDefault(); setDrag(d);
    const onMove = (ev: PointerEvent) => {
      const el = document.elementFromPoint(ev.clientX, ev.clientY) as HTMLElement | null; if (!el) return;
      const L = live.current;
      if (d.kind === "chapter") {
        const row = el.closest<HTMLElement>("[data-chapter-key]"); const tk = row?.dataset.chapterKey; if (!row || !tk || tk === d.id || tk === "unsorted") return;
        const r = row.getBoundingClientRect(); const keys = L.allParts.map((p) => p.key).filter((k) => k !== d.id);
        const to = keys.indexOf(tk) + (ev.clientY > r.top + r.height / 2 ? 1 : 0);
        if (L.allParts.findIndex((p) => p.key === d.id) !== to) L.placeChapter(d.id, to);
        return;
      }
      const noteEl = el.closest<HTMLElement>("[data-note-id]");
      if (noteEl) {
        const tid = noteEl.dataset.noteId!, tpart = noteEl.dataset.part!; if (tid === d.id) return;
        const part = L.allParts.find((p) => p.key === tpart); if (!part) return;
        const r = noteEl.getBoundingClientRect(); const ids = part.notes.map((n) => n.id).filter((x) => x !== d.id);
        const after = ev.clientY > r.top + r.height / 2; const before = after ? ids[ids.indexOf(tid) + 1] ?? null : tid;
        const cur = part.notes.map((n) => n.id); const now = cur.indexOf(d.id);
        if (now >= 0 && (before ? cur[now + 1] === before : now === cur.length - 1)) return;
        L.placeNote(d.id, tpart, before);
        return;
      }
      const head = el.closest<HTMLElement>("[data-chapter-key]");
      if (head && L.by === "own" && head.dataset.chapterKey) { const k = head.dataset.chapterKey; const home = L.allParts.find((p) => p.notes.some((n) => n.id === d.id)); if (home?.key !== k) L.placeNote(d.id, k, null); }
    };
    const end = () => { setDrag(null); window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", end); window.removeEventListener("pointercancel", end); };
    window.addEventListener("pointermove", onMove); window.addEventListener("pointerup", end); window.addEventListener("pointercancel", end);
  };
  const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const bandOf = (p: { key: string; colour?: string }) => s.bandFor[p.key] ?? (s.bands === "none" ? undefined : s.bands === "pillar" ? p.colour ?? s.bandColour : s.bandColour);

  // The facts the drawn book and the price use.
  const span = bookNotes.length ? `${fullDate(bookNotes.reduce((a, n) => (n.date < a ? n.date : a), bookNotes[0].date))} to ${fullDate(bookNotes.reduce((a, n) => (n.date > a ? n.date : a), bookNotes[0].date))}` : "";
  const pillarsCount = new Set(bookNotes.map(pillarOfNote).filter(Boolean)).size;
  const title = s.name.trim() ? `${s.name.trim()}’s notes` : "My notes";
  const words = bookNotes.reduce((t, n) => t + (n.body?.split(/\s+/).length ?? 0), 0) + [s.foreword, s.dedication, s.epigraph].join(" ").split(/\s+/).length;
  const images = bookNotes.filter((n) => n.img).length;
  const cites = s.withCites ? citations.length : 0;
  const extraPages = (s.dedication.trim() ? 2 : 0) + (s.epigraph.trim() ? 2 : 0) + (s.foreword.trim() ? 2 : 0);
  const printPages = pagesFor(size, binding, words, images, parts.length || 1, cites) + extraPages;
  const price = estimate(size, binding, printPages);
  const sizeInfo = SIZES.find((x) => x.id === size)!;
  const theme = COVERS.find((c) => c.id === s.cover) ?? COVERS[0];
  const pick = [...bookNotes].reverse().find((n) => !n.img && (n.body?.length ?? 0) > 120) ?? bookNotes[bookNotes.length - 1];
  const pickPillar = pick ? pillarOfNote(pick) : undefined;
  const facts: BookFacts = {
    title, name: s.name, notes: bookNotes.length, pillars: pillarsCount, span, pages: printPages, cites,
    parts: [...parts.map((p) => ({ title: p.title, count: p.notes.length })), ...(cites ? [{ title: "Passages I kept", count: cites }] : [])],
    sample: pick ? { kicker: `${done(pick.format)} · ${dayMonth(pick.date)}`, title: pick.title, body: pick.format === "Voice Note" ? `Transcript: ${pick.body}` : pick.body, source: sourceOf(pick.workId)?.title, colour: pickPillar ? pillarOf(pickPillar as PillarId).colour : "#63625D", poem: pick.format === "Poem" } : undefined,
    year: String(new Date().getFullYear()), colours: COVER_COLOURS, empty: !bookNotes.length,
    subtitle: s.subtitle.trim(), backLine: s.backLine.trim(), theme,
  };
  const lines = useMemo(() => notes.flatMap((n) => (n.body ?? "").split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter((x) => x.length > 30 && x.length < 180)).slice(0, 40), [notes]);
  const orn = ORNAMENTS.find((o) => o.id === s.ornament)!;
  const liveData: LiveBookData = {
    theme, dedication: s.dedication, epigraph: s.epigraph, epigraphBy: s.epigraphBy, foreword: s.foreword, ornament: orn.mark,
    parts: parts.map((p) => ({ key: p.key, title: p.title, band: bandOf(p), notes: p.notes.map((n) => { const pid = pillarOfNote(n); return {
      id: n.id, kicker: `${done(n.format)} · ${dayMonth(n.date)}${n.stamp ? ` · at ${n.stamp}` : ""}`, colour: pid ? pillarOf(pid as PillarId).colour : "#63625D",
      title: n.title, body: n.format === "Voice Note" ? `Transcript: ${n.body}` : n.body, img: n.img, poem: n.format === "Poem", source: sourceOf(n.workId)?.title }; }) })),
    cites: s.withCites ? citations.map((c) => ({ id: c.id, passage: c.passage, author: c.author, source: c.source, note: c.note })) : [],
  };

  return (
    <main className="mx-auto max-w-[820px] px-4 pb-24 pt-10 sm:px-8 print:max-w-none print:p-0">
      <section className="mb-12 print:hidden" aria-labelledby="book-h">
        <Link href="/studio" className="text-[13px] text-muted hover:text-ink">← Back to My Studio</Link>
        <div className="mt-6 grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <div className="kicker mb-3">Your commonplace book</div>
            <h1 id="book-h" className="font-serif text-[clamp(34px,5vw,48px)] font-normal leading-[1.05] tracking-[-0.01em]">Everything you’ve written, bound as a book.</h1>
            <p className="mt-4 text-[16px] leading-relaxed text-ink2">Your notes, poems, sketches and voice-note transcripts, set in proper type with a cover, a contents page and a part for each pillar. You’re the editor: choose what goes in, the order, and how it looks.</p>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-[14px]" data-testid="book-facts">
              <li><div className="kicker">Size</div>{sizeInfo.name}, {binding}</li>
              <li><div className="kicker">Pages</div>{bookNotes.length ? `About ${printPages}` : "Grows with your notes"}</li>
              <li><div className="kicker">Inside</div>{bookNotes.length} {bookNotes.length === 1 ? "note" : "notes"}, {parts.length} {parts.length === 1 ? "part" : "parts"}</li>
              <li><div className="kicker">Cost</div>Free to print yourself, or printed for you from {pounds(price.total)}</li>
            </ul>
          </div>
          <TurningBook f={facts} binding={binding} ratio={sizeInfo.ratio} />
        </div>
      </section>

      {/* The editor */}
      <section className="mb-12 flex flex-col gap-3 print:hidden" aria-labelledby="edit-h">
        <div className="flex items-baseline justify-between gap-4"><h2 id="edit-h" className="font-serif text-[28px] font-normal">Edit your book</h2>
          <button type="button" className={`${btn.quiet} text-xs`} onClick={() => { if (confirm("Put every setting back to how it started?")) reset(); }}>Start again</button></div>

        <Fold id="contents" title="What goes in" hint={`${bookNotes.length} of ${notes.length} notes · ${parts.length} ${parts.length === 1 ? "chapter" : "chapters"}`} open>
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-ink2">Dates</span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Quick dates">
              {([["Everything", "", ""], ["This year", `${new Date().getFullYear()}-01-01`, ""], ["Last 12 months", yearsAgo(1), ""]] as const).map(([l, f, t]) => (
                <button key={l} type="button" aria-pressed={s.from === f && s.to === t} className={chipClass(s.from === f && s.to === t)} data-testid={`book-range-${l.split(" ")[0].toLowerCase()}`} onClick={() => set({ from: f, to: t })}>{l}</button>
              ))}
            </div>
            <div className="flex flex-wrap gap-3">
              <label className={label}>From<input type="date" className={input} value={s.from} max={s.to || today()} onChange={(e) => set({ from: e.target.value })} data-testid="book-from" /></label>
              <label className={label}>To<input type="date" className={input} value={s.to} min={s.from} onChange={(e) => set({ to: e.target.value })} data-testid="book-to" /></label>
            </div>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Arrange by">
            <span className="w-full text-xs font-medium text-ink2">Chapters by</span>
            {([["pillar", "Pillar"], ["topic", "Topic"], ["issue", "Issue"], ["date", "Date"], ["own", "My own chapters"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={by === k} className={chipClass(by === k)} data-testid={`book-by-${k}`} onClick={() => chooseBy(k)}>{l}</button>)}
            {by === "own" && <p className="w-full text-[13px] text-ink2">Your chapters start from how they were grouped before. Rename them, add new ones, and drag notes between them. New notes wait in <em>Unsorted</em> until you place them.</p>}
          </div>
          {allParts.length > 0 && (
            <div className="flex flex-col gap-2" data-testid="chapter-order">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1"><span className="text-xs font-medium text-ink2">Drag <span aria-hidden="true">⠿</span> to reorder (or use ▲ ▼). Untick to leave a chapter out. Open a chapter to order its notes.</span>
                {order && <button type="button" className={`${btn.quiet} text-xs`} onClick={() => { const o = { ...s.order }; delete o[by]; set({ order: o }); }}>Reset the order</button>}
                {by === "own" && <button type="button" className={`${btn.quiet} text-xs`} data-testid="own-restart" onClick={() => { if (confirm("Start your chapters again from the pillars? Your chapter names will go.")) set({ own: ownFrom("pillar"), noteOrder: Object.fromEntries(Object.entries(s.noteOrder).filter(([k]) => !k.startsWith("own:"))) }); }}>Start my chapters again</button>}</div>
              <ol className={`flex flex-col border border-line ${drag ? "select-none" : ""}`}>
                {allParts.map((p, i) => { const on = !s.skipParts.includes(p.key); const keptHere = p.notes.filter((n) => !s.skipNotes.includes(n.id)).length; const mine = by === "own" && p.key !== "unsorted"; const isOpen = openPart === p.key; return (
                  <li key={p.key} className={`border-b border-line last:border-b-0 ${drag?.kind === "chapter" && drag.id === p.key ? "bg-wash" : ""}`} data-testid={`chapter-${p.key}`} data-chapter-key={p.key}>
                    <div className="flex flex-wrap items-center gap-1.5 px-2 py-1.5">
                      {p.key !== "unsorted" ? <span role="button" tabIndex={-1} aria-label={`Drag “${p.title}”`} title="Drag to move" onPointerDown={(e) => startDrag(e, { kind: "chapter", id: p.key })} className="flex h-10 w-8 shrink-0 cursor-grab touch-none items-center justify-center text-lg text-muted active:cursor-grabbing" data-testid={`chapter-drag-${p.key}`}>⠿</span> : <span className="w-8 shrink-0" />}
                      <input type="checkbox" checked={on} onChange={() => set({ skipParts: toggle(s.skipParts, p.key) })} className="h-5 w-5 shrink-0 accent-[#1B4332]" aria-label={`Include “${p.title}”`} data-testid={`chapter-on-${p.key}`} />
                      {mine ? <input className={`min-h-10 min-w-0 flex-1 basis-[calc(100%-4.5rem)] border border-transparent bg-transparent px-2 font-serif text-[16px] sm:basis-0 hover:border-line focus:border-line ${on ? "" : "text-muted line-through"}`} value={s.own!.chapters.find((c) => c.id === p.key)?.title ?? ""} maxLength={60} aria-label="Chapter name" onChange={(e) => renameChapter(p.key, e.target.value)} data-testid={`chapter-name-${p.key}`} />
                        : <button type="button" className={`min-h-10 min-w-0 flex-1 basis-[calc(100%-4.5rem)] truncate text-left text-[15px] sm:basis-0 ${on ? "" : "text-muted line-through"}`} aria-expanded={isOpen} onClick={() => setOpenPart(isOpen ? null : p.key)}>{p.title}</button>}
                      <button type="button" className="ml-auto min-h-10 shrink-0 px-1.5 text-xs text-muted hover:text-ink sm:ml-0" aria-expanded={isOpen} aria-label={`${isOpen ? "Close" : "Open"} the notes in “${p.title}”`} onClick={() => setOpenPart(isOpen ? null : p.key)} data-testid={`chapter-open-${p.key}`}>{keptHere}/{p.notes.length} <span aria-hidden="true">{isOpen ? "▴" : "▾"}</span></button>
                      {p.key !== "unsorted" && <>
                        <button type="button" aria-label={`Move “${p.title}” up`} data-testid={`chapter-up-${p.key}`} disabled={i === 0} onClick={() => move(i, -1)} className="flex h-10 w-9 shrink-0 items-center justify-center border border-line text-ink2 hover:bg-hover disabled:opacity-30">▲</button>
                        <button type="button" aria-label={`Move “${p.title}” down`} data-testid={`chapter-down-${p.key}`} disabled={i >= allParts.filter((x) => x.key !== "unsorted").length - 1} onClick={() => move(i, 1)} className="flex h-10 w-9 shrink-0 items-center justify-center border border-line text-ink2 hover:bg-hover disabled:opacity-30">▼</button>
                      </>}
                      {mine && <button type="button" aria-label={`Remove the chapter “${p.title}”${p.notes.length ? " (its notes go to Unsorted)" : ""}`} title="Remove this chapter" data-testid={`chapter-remove-${p.key}`} onClick={() => { if (!p.notes.length || confirm(`Remove “${p.title}”? Its ${p.notes.length} ${p.notes.length === 1 ? "note goes" : "notes go"} to Unsorted.`)) removeChapter(p.key); }} className="flex h-10 w-9 shrink-0 items-center justify-center text-muted hover:text-ink">✕</button>}
                    </div>
                    {isOpen && (
                      <ul className="flex flex-col border-t border-line bg-sheet px-2 py-2">
                        {!p.notes.length && <li className="px-2 py-2 text-[13px] italic text-muted">No notes here yet. Drag a note onto this chapter, or move one here from another chapter.</li>}
                        {p.notes.map((n, j) => (
                          <li key={n.id} data-note-id={n.id} data-part={p.key} className={`flex flex-wrap items-center gap-x-1.5 gap-y-1 py-0.5 ${drag?.kind === "note" && drag.id === n.id ? "bg-wash" : ""}`} data-testid={`note-row-${n.id}`}>
                            <span role="button" tabIndex={-1} aria-label={`Drag “${n.title}”`} title="Drag to move" onPointerDown={(e) => startDrag(e, { kind: "note", id: n.id })} className="flex h-9 w-7 shrink-0 cursor-grab touch-none items-center justify-center text-muted active:cursor-grabbing" data-testid={`note-drag-${n.id}`}>⠿</span>
                            <label className="flex min-h-9 min-w-0 flex-1 items-center gap-2 text-[14px]"><input type="checkbox" checked={!s.skipNotes.includes(n.id)} onChange={() => set({ skipNotes: toggle(s.skipNotes, n.id) })} className="h-4 w-4 shrink-0 accent-[#1B4332]" data-testid={`note-on-${n.id}`} /><span className="min-w-0 flex-1 truncate">{n.title}</span><span className="hidden shrink-0 text-xs text-muted sm:inline">{dayMonth(n.date)}</span></label>
                            <button type="button" aria-label={`Move “${n.title}” up`} disabled={j === 0} onClick={() => moveNote(p, j, -1)} className="flex h-9 w-8 shrink-0 items-center justify-center text-xs text-ink2 hover:bg-hover disabled:opacity-30" data-testid={`note-up-${n.id}`}>▲</button>
                            <button type="button" aria-label={`Move “${n.title}” down`} disabled={j === p.notes.length - 1} onClick={() => moveNote(p, j, 1)} className="flex h-9 w-8 shrink-0 items-center justify-center text-xs text-ink2 hover:bg-hover disabled:opacity-30" data-testid={`note-down-${n.id}`}>▼</button>
                            {by === "own" && <select className="min-h-9 max-w-[9.5rem] border border-line bg-card px-1 text-xs" value={p.key} aria-label={`Chapter for “${n.title}”`} onChange={(e) => placeNote(n.id, e.target.value, null)} data-testid={`note-move-${n.id}`}>
                              {(s.own?.chapters ?? []).map((c) => <option key={c.id} value={c.id}>{c.title.trim() || "Untitled chapter"}</option>)}<option value="unsorted">Unsorted</option></select>}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ); })}
              </ol>
              {by === "own" && <button type="button" className={`${btn.quiet} self-start text-sm`} onClick={addChapter} data-testid="chapter-add">+ Add a chapter</button>}
            </div>
          )}
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" checked={s.sketches} onChange={(e) => set({ sketches: e.target.checked })} className="h-4 w-4 accent-[#1B4332]" />Include sketches</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={s.withCites} onChange={(e) => set({ withCites: e.target.checked })} className="h-4 w-4 accent-[#1B4332]" />Include passages I kept (always last)</label>
          </div>
        </Fold>

        <Fold id="cover" title="The cover" hint={`${theme.name} · ${title}`}>
          <div className="flex flex-col gap-2" role="radiogroup" aria-label="Cover colour">
            <span className="text-xs font-medium text-ink2">Cover colour</span>
            <div className="flex flex-wrap gap-2">{COVERS.map((c) => <button key={c.id} type="button" role="radio" aria-checked={s.cover === c.id} data-testid={`cover-${c.id}`} onClick={() => set({ cover: c.id })} className={`flex min-h-11 items-center gap-2 border px-3 text-sm ${s.cover === c.id ? "border-green bg-wash" : "border-line hover:bg-hover"}`}><span className="h-5 w-5 rounded-full border border-black/10" style={{ background: c.bg }} />{c.name}</button>)}</div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>Your name on the cover<input className={input} value={s.name} maxLength={30} onChange={(e) => set({ name: e.target.value })} placeholder="for example Daniel" data-testid="book-name" /></label>
            <label className={label}>Subtitle<input className={input} value={s.subtitle} maxLength={50} onChange={(e) => set({ subtitle: e.target.value })} placeholder={`for example Notes, ${new Date().getFullYear()}`} data-testid="book-subtitle" /></label>
          </div>
          <label className={label}>A line for the back cover<input className={input} value={s.backLine} maxLength={180} onChange={(e) => set({ backLine: e.target.value })} placeholder="Write one, or pick one of your own lines below" data-testid="book-backline" />
            {lines.length > 0 && <select className={`${input} font-normal`} value="" onChange={(e) => e.target.value && set({ backLine: e.target.value })} aria-label="Pick a line from your notes"><option value="">Pick a line from your notes…</option>{lines.map((l) => <option key={l} value={l}>{l.length > 90 ? l.slice(0, 88) + "…" : l}</option>)}</select>}</label>
        </Fold>

        <Fold id="opening" title="Opening pages" hint="A dedication, an opening quote and a foreword, all optional">
          <label className={label}>Dedication<input className={input} value={s.dedication} maxLength={120} onChange={(e) => set({ dedication: e.target.value })} placeholder="for example For Mum, who kept every letter" data-testid="book-dedication" /></label>
          <div className="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <label className={label}>Opening quote<textarea className={`${input} min-h-16 py-2`} value={s.epigraph} maxLength={400} onChange={(e) => set({ epigraph: e.target.value })} placeholder="A line that sets the tone" data-testid="book-epigraph" /></label>
            <label className={label}>Who said it<input className={input} value={s.epigraphBy} maxLength={60} onChange={(e) => set({ epigraphBy: e.target.value })} /></label>
          </div>
          {citations.length > 0 && <select className={input} value="" aria-label="Use a passage you kept" onChange={(e) => { const c = citations.find((x) => x.id === e.target.value); if (c) set({ epigraph: c.passage, epigraphBy: c.author }); }}><option value="">Or use a passage you kept…</option>{citations.map((c) => <option key={c.id} value={c.id}>{c.passage.slice(0, 80)}{c.passage.length > 80 ? "…" : ""} ({c.author})</option>)}</select>}
          <label className={label}>Foreword<textarea className={`${input} min-h-28 py-2`} value={s.foreword} maxLength={3000} onChange={(e) => set({ foreword: e.target.value })} placeholder="A page to introduce your book: why you kept it, what you noticed." data-testid="book-foreword" /></label>
        </Fold>

        <Fold id="look" title="Colours and details" hint="Colour bands on chapter headings, and dividers between notes">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-ink2">Colour bands on chapter headings</span>
            <div className="flex flex-wrap gap-2">{([["pillar", "Pillar colours"], ["one", "One colour"], ["none", "No bands"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={s.bands === k} className={chipClass(s.bands === k)} data-testid={`bands-${k}`} onClick={() => set({ bands: k, bandFor: {} })}>{l}</button>)}</div>
            {s.bands === "one" && <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Band colour">{SWATCHES.map((w) => <button key={w.c} type="button" role="radio" aria-checked={s.bandColour === w.c} aria-label={w.n} title={w.n} onClick={() => set({ bandColour: w.c })} className={`h-10 w-10 rounded-full border-2 ${s.bandColour === w.c ? "border-ink" : "border-transparent"}`} style={{ background: w.c }} />)}</div>}
            {s.bands !== "none" && parts.length > 0 && (
              <ul className="flex flex-col gap-2">
                {parts.map((p) => <li key={p.key} className="flex flex-wrap items-center gap-2"><span className="min-w-[10rem] flex-1 truncate text-[14px]">{p.title}</span>
                  <span className="flex flex-wrap gap-1">{SWATCHES.map((w) => <button key={w.c} type="button" aria-pressed={bandOf(p) === w.c} aria-label={`${w.n} for “${p.title}”`} title={w.n} onClick={() => set({ bandFor: { ...s.bandFor, [p.key]: w.c } })} className={`h-7 w-7 rounded-full border-2 ${bandOf(p) === w.c ? "border-ink" : "border-transparent"}`} style={{ background: w.c }} />)}</span></li>)}
              </ul>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-ink2">Between notes</span>
            <div className="flex flex-wrap gap-2">{ORNAMENTS.map((o) => <button key={o.id} type="button" aria-pressed={s.ornament === o.id} className={chipClass(s.ornament === o.id)} onClick={() => set({ ornament: o.id })}>{o.mark && <span className="mr-1.5 font-serif">{o.mark}</span>}{o.label}</button>)}</div>
          </div>
        </Fold>
      </section>

      <section className="mb-12 print:hidden">
        <div className="kicker mb-2 text-center">Inside the book</div>
        <h2 className="mb-2 text-center font-serif text-[28px] font-normal">Turn the pages of your book</h2>
        <p className="mx-auto mb-8 max-w-md text-center text-[14px] text-ink2">{bookNotes.length ? "Every page as it will print, at the size you’ve picked. Tap a page, swipe, or use the arrow keys. Every change you make above shows here straight away." : "Write a note in My Studio and your pages will appear here."}</p>
        <LiveBook data={liveData} facts={facts} ratio={sizeInfo.ratio} wordsPerPage={sizeInfo.wordsPerPage} />
        <p className="mx-auto mt-4 max-w-md text-center text-[12px] text-muted" data-testid="live-caveat">This preview is laid out at your chosen size, so it’s very close to the printed book. In the final print file, a page may break in a slightly different place.</p>
      </section>

      <section className="mb-10 grid gap-4 print:hidden">
        <div className="border border-line bg-card p-5 sm:p-7" data-testid="print-order">
          <div className="kicker mb-2">Printed for you</div>
          <h2 className="font-serif text-[26px] font-normal leading-tight">Order a printed, bound copy</h2>
          <p className="mt-2 text-[15px] text-ink2">Printed, bound and posted to your door. The price depends on the size, the binding and how many pages your book fills.</p>
          <div className="mt-5 flex flex-col gap-2" role="radiogroup" aria-label="Binding">
            <span className="text-xs font-medium text-ink2">Binding</span>
            <div className="grid gap-2 sm:grid-cols-2">{BINDINGS.map((x) => <button key={x.id} type="button" role="radio" aria-checked={binding === x.id} data-testid={`print-binding-${x.id}`} onClick={() => setBinding(x.id)} className={`flex min-h-12 flex-col justify-center border px-4 py-2 text-left ${binding === x.id ? "border-green bg-wash" : "border-line bg-card hover:bg-hover"}`}><span className="text-[15px] font-medium">{x.name}</span><span className="text-[13px] text-muted">{x.note}</span></button>)}</div>
          </div>
          <div className="mt-4 flex flex-col gap-2" role="radiogroup" aria-label="Size">
            <span className="text-xs font-medium text-ink2">Size</span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{SIZES.map((x) => <button key={x.id} type="button" role="radio" aria-checked={size === x.id} data-testid={`print-size-${x.id}`} onClick={() => setSize(x.id)} className={`flex min-h-12 flex-col justify-center border px-3 py-2 text-left ${size === x.id ? "border-green bg-wash" : "border-line bg-card hover:bg-hover"}`}><span className="text-[15px] font-medium">{x.name}</span><span className="text-[12px] text-muted">{x.mm}</span></button>)}</div>
            <span className="text-[12px] text-muted">{sizeInfo.note}.</span>
          </div>
          <div className="mt-5 flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-end sm:justify-between">
            <dl className="grid grid-cols-[auto_auto] gap-x-6 gap-y-1 text-[14px]" data-testid="print-price">
              <dt className="text-muted">Your book</dt><dd>{sizeInfo.name} {binding}, about {printPages} pages</dd>
              <dt className="text-muted">Printing and binding</dt><dd>{pounds(price.print)}</dd>
              <dt className="text-muted">UK postage</dt><dd>{pounds(price.postage)}</dd>
              <dt className="font-medium">Estimated total</dt><dd className="font-serif text-2xl" data-testid="print-total">{pounds(price.total)}</dd>
            </dl>
            <div className="flex flex-col items-start gap-1 sm:items-end">
              <button type="button" className={`${btn.primary} cursor-not-allowed opacity-50`} disabled aria-describedby="print-soon">Order a printed copy</button>
              <span id="print-soon" className="text-[12px] text-muted">Coming soon. Prices are estimates.</span>
            </div>
          </div>
          <p className="mt-4 text-[12px] text-muted">Includes a small amount that helps keep Best in Class free of adverts. Printed and posted by our print partner, Lulu.</p>
        </div>
        <div className="flex flex-col gap-3 border border-line bg-sheet p-5 sm:p-7">
          <div className="kicker">Print it yourself</div>
          <h2 className="font-serif text-[26px] font-normal leading-tight">Free, as a PDF</h2>
          <p className="text-[15px] text-ink2">Press <strong>Save as PDF</strong>, then choose “Save as PDF” as the printer. Print it at home or take the file to any print shop. It never leaves this device.</p>
          <button type="button" className={`${btn.primary} self-start`} onClick={() => { count("book_pdf", { kind: binding }); window.print(); }} disabled={!bookNotes.length} data-testid="book-pdf">Save as PDF</button>
        </div>
      </section>

      {ready && !notes.length && <p className="font-serif text-lg italic text-muted">Your Studio is empty. Write a note first, and your book will begin. <Link href="/studio" className="not-italic text-green underline underline-offset-4">Go to My Studio</Link></p>}
      {ready && notes.length > 0 && !bookNotes.length && <p className="font-serif text-lg italic text-muted print:hidden">Nothing is in the book with these choices. Widen the dates or tick a chapter back in.</p>}

      {bookNotes.length > 0 && (
        <article className="hidden font-serif text-ink print:block" data-testid="book-pages">
          {/* Cover */}
          <section className="flex min-h-[70vh] flex-col justify-between p-10 print:min-h-[250mm]" style={{ background: theme.bg, color: theme.text, WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" }}>
            <span className="self-start rounded-[2px] p-1.5" style={{ background: theme.chip }}><Mark size={44} /></span>
            <div>
              <div className="mb-4 font-sans text-xs uppercase tracking-[0.2em]" style={{ color: theme.soft }}>A commonplace book</div>
              <h2 className="text-[clamp(40px,7vw,64px)] font-normal leading-[1.02] tracking-[-0.02em]">{title}</h2>
              <p className="mt-4 text-xl italic" style={{ color: theme.soft }}>{s.subtitle.trim() || `${bookNotes.length} notes across ${pillarsCount} ${pillarsCount === 1 ? "pillar" : "pillars"}, ${span}.`}</p>
            </div>
            <div className="font-sans text-xs" style={{ color: theme.soft }}>Kept in Best in Class · A civil medium</div>
          </section>

          {s.dedication.trim() && <section className="book-break mt-16 flex min-h-[40vh] items-center justify-center text-center print:mt-0 print:min-h-[240mm]" data-testid="page-dedication"><p className="max-w-md text-2xl italic">{s.dedication.trim()}</p></section>}
          {s.epigraph.trim() && <section className="book-break mt-16 flex min-h-[40vh] items-center justify-center print:mt-0 print:min-h-[240mm]"><figure className="max-w-md"><blockquote className="text-2xl italic leading-snug">“{s.epigraph.trim()}”</blockquote>{s.epigraphBy.trim() && <figcaption className="mt-3 text-right font-sans text-sm text-muted">{s.epigraphBy.trim()}</figcaption>}</figure></section>}

          {/* Contents */}
          <section className="book-break mt-16 print:mt-0">
            <h3 className="mb-6 font-sans text-xs uppercase tracking-[0.2em] text-muted">Contents</h3>
            <ol className="flex flex-col gap-2 text-xl">
              {s.foreword.trim() && <li className="flex justify-between gap-4 border-b border-line pb-2"><span className="italic">Foreword</span></li>}
              {parts.map((p, i) => <li key={p.key} className="flex justify-between gap-4 border-b border-line pb-2"><span>{i + 1}. {p.title}</span><span className="font-sans text-sm text-muted">{p.notes.length} {p.notes.length === 1 ? "note" : "notes"}</span></li>)}
              {cites > 0 && <li className="flex justify-between gap-4 border-b border-line pb-2"><span>{parts.length + 1}. Passages I kept</span><span className="font-sans text-sm text-muted">{cites}</span></li>}
            </ol>
          </section>

          {s.foreword.trim() && <section className="book-break mt-16 print:mt-0"><h3 className="mb-6 text-4xl font-normal">Foreword</h3><p className="whitespace-pre-line text-[17px] leading-[1.7]">{s.foreword.trim()}</p></section>}

          {parts.map((part, i) => { const band = bandOf(part); return (
            <section key={part.key} className="book-break mt-16 print:mt-0" data-testid={`part-${part.key}`}>
              {band ? (
                <div className="mb-8 px-6 py-5 text-white" style={{ background: band, WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" }} data-band={band}>
                  <div className="font-sans text-xs uppercase tracking-[0.2em] opacity-80">Part {i + 1}</div>
                  <h3 className="text-4xl font-normal">{part.title}</h3>
                </div>
              ) : (
                <div className="mb-8 border-b-2 border-ink pb-3">
                  <div className="font-sans text-xs uppercase tracking-[0.2em] text-muted">Part {i + 1}</div>
                  <h3 className="text-4xl font-normal">{part.title}</h3>
                </div>
              )}
              {part.notes.map((n, j) => { const src = sourceOf(n.workId); const pid = pillarOfNote(n); return (
                <div key={n.id} className="book-keep mb-10">
                  {j > 0 && orn.mark && <div aria-hidden="true" className="mb-8 text-center text-muted">{orn.mark}</div>}
                  <div className="mb-1 font-sans text-[11px] uppercase tracking-[0.14em]" style={{ color: pid ? pillarOf(pid as PillarId).colour : "#63625D" }}>{done(n.format)} · {dayMonth(n.date)}{n.stamp ? ` · at ${n.stamp}` : ""}</div>
                  <h4 className="mb-2 text-2xl font-normal leading-snug">{n.title}</h4>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {n.img && <img src={n.img} alt={n.body} className="my-3 max-h-[110mm] w-auto max-w-full border border-line object-contain" />}
                  <p className={`whitespace-pre-line text-[17px] leading-[1.7] ${n.format === "Poem" ? "pl-6 italic" : ""}`}>{n.format === "Voice Note" ? `Transcript: ${n.body}` : n.body}</p>
                  {src && <p className="mt-2 font-sans text-xs text-muted">In response to “{src.title}”</p>}
                </div>
              ); })}
            </section>
          ); })}

          {cites > 0 && (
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

          {s.backLine.trim() && <section className="book-break mt-16 flex min-h-[40vh] flex-col items-center justify-center gap-6 p-10 text-center print:mt-0 print:min-h-[250mm]" style={{ background: theme.bg, color: theme.text, WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" }}><p className="max-w-md text-2xl italic">“{s.backLine.trim()}”</p><span className="rounded-[2px] p-1" style={{ background: theme.chip }}><Mark size={24} /></span></section>}
        </article>
      )}
    </main>
  );
}

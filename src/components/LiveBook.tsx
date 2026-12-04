"use client";
// The live book (owner, 4 Dec 2026): the person's own commonplace book, laid out page by page at the size they picked,
// with every edit showing at once (cover, chapter order, bands, dividers, opening pages, notes in or out). Turn the
// pages by tapping, swiping or the arrow keys. Pages are laid out by measuring the real text in a hidden copy, so they
// match the print closely; the exact page breaks in the final print file may still differ slightly (said on screen).
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Back, Cover, type BookFacts, type CoverTheme } from "./BookShowcase";

export type LiveNote = { id: string; kicker: string; colour: string; title: string; body: string; img?: string; poem?: boolean; source?: string };
export type LivePart = { key: string; title: string; band?: string; notes: LiveNote[] };
export type LiveCite = { id: string; passage: string; author: string; source: string; note?: string };
export type LiveBookData = {
  theme: CoverTheme; dedication: string; epigraph: string; epigraphBy: string; foreword: string;
  parts: LivePart[]; cites: LiveCite[]; ornament: string;
};

const W = 340; // the drawn page's width in screen pixels before scaling
const PAD = { x: 28, top: 30, bottom: 36 };

/** Things that flow onto pages. Paragraphs can be split across pages; everything else stays whole. */
type Block =
  | { t: "head"; label: string; title: string; band?: string; part?: string; break: true }
  | { t: "noteHead"; kicker: string; colour: string; title: string }
  | { t: "orn"; mark: string }
  | { t: "para"; text: string; poem?: boolean; last?: boolean }
  | { t: "img"; src: string; alt: string }
  | { t: "src"; text: string }
  | { t: "cite"; c: LiveCite };
type Piece = { b: number; text?: string };
type Page =
  | { kind: "cover" } | { kind: "back" } | { kind: "blank" } | { kind: "dedication" } | { kind: "epigraph" } | { kind: "contents" }
  | { kind: "flow"; pieces: Piece[] };

function blocksOf(d: LiveBookData): Block[] {
  const out: Block[] = [];
  const paras = (text: string, poem?: boolean) => {
    const ps = text.split(/\n{2,}|\n(?=\S)/).map((x) => x.trim()).filter(Boolean);
    if (poem) { const lines = text.split("\n"); lines.forEach((l, i) => out.push({ t: "para", text: l || " ", poem: true, last: i === lines.length - 1 })); return; }
    ps.forEach((p, i) => out.push({ t: "para", text: p, last: i === ps.length - 1 }));
  };
  if (d.foreword.trim()) { out.push({ t: "head", label: "", title: "Foreword", break: true }); paras(d.foreword.trim()); }
  d.parts.forEach((p, i) => {
    out.push({ t: "head", label: `Part ${i + 1}`, title: p.title, band: p.band, part: p.key, break: true });
    p.notes.forEach((n, j) => {
      if (j > 0 && d.ornament) out.push({ t: "orn", mark: d.ornament });
      out.push({ t: "noteHead", kicker: n.kicker, colour: n.colour, title: n.title });
      if (n.img) out.push({ t: "img", src: n.img, alt: n.body });
      paras(n.body || " ", n.poem);
      if (n.source) out.push({ t: "src", text: `In response to “${n.source}”` });
    });
  });
  if (d.cites.length) {
    out.push({ t: "head", label: `Part ${d.parts.length + 1}`, title: "Passages I kept", part: "cites", break: true });
    d.cites.forEach((c) => out.push({ t: "cite", c }));
  }
  return out;
}

/** One flowing block, drawn the same way in the hidden measuring copy and on the page. */
function BlockView({ b, text, fs }: { b: Block; text?: string; fs: number }) {
  switch (b.t) {
    case "head":
      return b.band ? (
        <div className="px-3 py-2.5 text-white" style={{ background: b.band, marginBottom: fs * 1.4 }} data-band={b.band}>
          {b.label && <div className="font-sans uppercase tracking-[0.2em] opacity-80" style={{ fontSize: fs * 0.62 }}>{b.label}</div>}
          <div className="font-serif leading-tight" style={{ fontSize: fs * 1.9 }}>{b.title}</div>
        </div>
      ) : (
        <div className="border-b-2 border-ink pb-1.5" style={{ marginBottom: fs * 1.4 }}>
          {b.label && <div className="font-sans uppercase tracking-[0.2em] text-muted" style={{ fontSize: fs * 0.62 }}>{b.label}</div>}
          <div className="font-serif leading-tight" style={{ fontSize: fs * 1.9 }}>{b.title}</div>
        </div>
      );
    case "noteHead":
      return (
        <div style={{ paddingBottom: fs * 0.4 }}>
          <div className="font-sans uppercase tracking-[0.14em]" style={{ fontSize: fs * 0.6, color: b.colour }}>{b.kicker}</div>
          <div className="font-serif leading-snug" style={{ fontSize: fs * 1.35 }}>{b.title}</div>
        </div>
      );
    case "orn": return <div aria-hidden="true" className="text-center text-muted" style={{ fontSize: fs, padding: `${fs * 0.9}px 0` }}>{b.mark}</div>;
    case "para": return <p className={`font-serif ${b.poem ? "pl-[6%] italic" : ""}`} style={{ fontSize: fs, lineHeight: 1.6, paddingBottom: b.last ? fs * 0.7 : b.poem ? 0 : fs * 0.5 }}>{text ?? b.text}</p>;
    // eslint-disable-next-line @next/next/no-img-element
    case "img": return <div style={{ paddingBottom: fs * 0.6 }}><img src={b.src} alt={b.alt} className="block max-w-full border border-line object-contain" style={{ maxHeight: W * 0.75 }} /></div>;
    case "src": return <p className="font-sans text-muted" style={{ fontSize: fs * 0.62, paddingBottom: fs * 0.4 }}>{b.text}</p>;
    case "cite": return (
      <div className="border-l-2 border-line pl-3" style={{ marginBottom: fs * 1.1 }}>
        <p className="font-serif italic" style={{ fontSize: fs, lineHeight: 1.55 }}>“{b.c.passage}”</p>
        <p className="font-sans text-muted" style={{ fontSize: fs * 0.6, marginTop: 2 }}>{b.c.author} · {b.c.source}</p>
        {b.c.note && <p className="font-serif text-ink2" style={{ fontSize: fs * 0.9, marginTop: 3 }}>{b.c.note}</p>}
      </div>
    );
  }
}

/** Lay the blocks out on pages by measuring them in the hidden copy. */
function paginate(blocks: Block[], els: (HTMLElement | null)[], inner: number, probe: HTMLElement): Piece[][] {
  const pages: Piece[][] = [];
  let cur: Piece[] = [], left = inner;
  const turn = () => { pages.push(cur); cur = []; left = inner; };
  const heightOf = (i: number, text?: string) => {
    const el = els[i]; if (!el) return 0;
    if (text === undefined) return el.offsetHeight;
    const c = el.cloneNode(true) as HTMLElement; const p = c.querySelector("p"); if (p) p.textContent = text;
    probe.appendChild(c); const h = c.offsetHeight; probe.removeChild(c); return h;
  };
  blocks.forEach((b, i) => {
    if (b.t === "head" && cur.length) turn();
    const h = heightOf(i);
    // A note's heading stays with at least two lines of what follows.
    if (b.t === "noteHead" || b.t === "orn") {
      const next = Math.min(heightOf(i + 1), 40);
      if (cur.length && h + next > left) turn();
      cur.push({ b: i }); left -= h; return;
    }
    if (h <= left || !cur.length && b.t !== "para") { cur.push({ b: i }); left -= h; return; }
    if (b.t !== "para") { turn(); cur.push({ b: i }); left -= h; return; }
    // Split a paragraph at the last word that still fits, as many times as it needs.
    let words = b.text.split(/\s+/);
    while (words.length) {
      const all = words.join(" ");
      if (heightOf(i, all) <= left) { cur.push({ b: i, text: all }); left -= heightOf(i, all); break; }
      let lo = 0, hi = words.length - 1;
      while (lo < hi) { const mid = Math.ceil((lo + hi) / 2); if (heightOf(i, words.slice(0, mid).join(" ")) <= left) lo = mid; else hi = mid - 1; }
      if (lo === 0) { if (!cur.length) { cur.push({ b: i, text: all }); break; } turn(); continue; }
      cur.push({ b: i, text: words.slice(0, lo).join(" ") }); words = words.slice(lo); turn();
    }
  });
  if (cur.length) pages.push(cur);
  return pages;
}

export default function LiveBook({ data, facts, ratio, wordsPerPage }: { data: LiveBookData; facts: BookFacts; ratio: number; wordsPerPage: number }) {
  const H = Math.round(W * ratio);
  const fs = Math.max(8.5, Math.min(13.5, 11 * Math.sqrt(290 / wordsPerPage)));
  const inner = H - PAD.top - PAD.bottom;
  const blocks = useMemo(() => blocksOf(data), [data]);
  const sig = useMemo(() => JSON.stringify(blocks, (k, v) => (k === "src" && typeof v === "string" && v.length > 80 ? v.length : v)) + `|${H}|${fs}`, [blocks, H, fs]);
  const measureRefs = useRef<(HTMLElement | null)[]>([]);
  const probe = useRef<HTMLDivElement>(null);
  const [flow, setFlow] = useState<Piece[][]>([]);
  const [fontsReady, setFontsReady] = useState(0);
  useEffect(() => { document.fonts?.ready.then(() => setFontsReady((x) => x + 1)); }, []);
  useLayoutEffect(() => {
    if (!probe.current) return;
    setFlow(paginate(blocks, measureRefs.current, inner, probe.current));
  }, [sig, fontsReady]); // eslint-disable-line react-hooks/exhaustive-deps

  // The whole book: cover, opening pages, contents, the flowing pages, then the back cover on a left-hand page.
  const pages = useMemo(() => {
    const ps: Page[] = [{ kind: "cover" }];
    if (data.dedication.trim()) ps.push({ kind: "dedication" });
    if (data.epigraph.trim()) ps.push({ kind: "epigraph" });
    ps.push({ kind: "contents" });
    flow.forEach((pieces) => ps.push({ kind: "flow", pieces }));
    if (ps.length % 2 === 0) ps.push({ kind: "blank" });
    ps.push({ kind: "back" });
    return ps;
  }, [flow, data.dedication, data.epigraph]);
  // Where each part starts, for the contents page and "Go to".
  const startOf = useMemo(() => {
    const m: Record<string, number> = {};
    pages.forEach((p, i) => { if (p.kind === "flow") p.pieces.forEach((x) => { const b = blocks[x.b]; if (b?.t === "head") { const k = b.part ?? b.title; if (!(k in m)) m[k] = i; } }); });
    return m;
  }, [pages, blocks]);

  // Spread on wide screens (cover alone on the right), one page at a time on phones.
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width)); ro.observe(el); return () => ro.disconnect();
  }, []);
  const single = width > 0 && width < 620;
  const [at, setAt] = useState(0); // page index (single) or spread index
  const lastSpread = Math.ceil((pages.length - 1) / 2);
  const max = single ? pages.length - 1 : lastSpread;
  useEffect(() => { setAt((a) => Math.min(a, max)); }, [max]);
  const spreadOfPage = (i: number) => (i === 0 ? 0 : Math.ceil(i / 2));
  const [turning, setTurning] = useState<null | 1 | -1>(null);
  const turnRef = useRef<0 | 1 | -1>(0);
  const go = useCallback((d: 1 | -1) => {
    if (turning) return;
    const next = at + d; if (next < 0 || next > max) return;
    turnRef.current = d; setTurning(d);
  }, [at, max, turning]);
  const done = useCallback(() => { const t = turnRef.current; if (!t) return; turnRef.current = 0; setAt((a) => Math.min(max, Math.max(0, a + t))); setTurning(null); }, [max]);
  // If the animation never reports that it ended (some browsers, or motion switched off), finish the turn anyway.
  useEffect(() => { if (!turning) return; const id = window.setTimeout(done, 900); return () => window.clearTimeout(id); }, [turning, done]);
  const jump = (page: number) => { turnRef.current = 0; setTurning(null); setAt(single ? page : spreadOfPage(page)); };
  const [toggle, setToggle] = useState(0); // remount the switch between single and spread cleanly
  useEffect(() => { setAt((a) => (single ? Math.max(0, a * 2 - 1) : spreadOfPage(a))); setToggle((x) => x + 1); }, [single]); // eslint-disable-line react-hooks/exhaustive-deps

  const paper: CSSProperties = { width: W, height: H, background: "#fbf8ef" };
  const pageNode = (i: number | null, side: "l" | "r" | "s"): ReactNode => {
    if (i === null || i < 0 || i >= pages.length) return <div style={{ width: W, height: H }} />;
    const p = pages[i];
    const shade = side === "l" ? "linear-gradient(90deg,transparent 86%,rgba(0,0,0,.10))" : side === "r" ? "linear-gradient(270deg,transparent 86%,rgba(0,0,0,.10))" : undefined;
    if (p.kind === "cover") return <div style={{ width: W, height: H, background: data.theme.bg }} data-testid="live-cover"><Cover f={facts} /></div>;
    if (p.kind === "back") return <div style={{ width: W, height: H, background: data.theme.bg }} data-testid="live-back"><Back f={facts} /></div>;
    const folio = p.kind === "flow" || p.kind === "contents" ? i : null;
    return (
      <div className="relative overflow-hidden text-ink" style={{ ...paper, backgroundImage: shade }} data-testid={`live-page-${i}`} data-kind={p.kind}>
        <div className="absolute" style={{ left: PAD.x, right: PAD.x, top: PAD.top, height: inner }}>
          {p.kind === "dedication" && <div className="flex h-full items-center justify-center text-center font-serif italic" style={{ fontSize: fs * 1.5 }}>{data.dedication.trim()}</div>}
          {p.kind === "epigraph" && <figure className="flex h-full flex-col justify-center"><blockquote className="font-serif italic leading-snug" style={{ fontSize: fs * 1.45 }}>“{data.epigraph.trim()}”</blockquote>{data.epigraphBy.trim() && <figcaption className="mt-2 text-right font-sans text-muted" style={{ fontSize: fs * 0.75 }}>{data.epigraphBy.trim()}</figcaption>}</figure>}
          {p.kind === "contents" && (
            <div>
              <div className="mb-4 font-sans uppercase tracking-[0.2em] text-muted" style={{ fontSize: fs * 0.62 }}>Contents</div>
              <ol className="flex flex-col font-serif" style={{ fontSize: fs * 1.1, gap: fs * 0.45 }} data-testid="live-contents">
                {data.foreword.trim() && <li className="flex justify-between gap-2 border-b border-line pb-1"><span className="italic">Foreword</span><span className="font-sans text-muted" style={{ fontSize: fs * 0.75 }}>{startOf.Foreword ?? ""}</span></li>}
                {data.parts.slice(0, 16).map((pt, k) => <li key={pt.key} className="flex justify-between gap-2 border-b border-line pb-1"><span className="truncate">{k + 1}. {pt.title}</span><span className="shrink-0 font-sans text-muted" style={{ fontSize: fs * 0.75 }}>{startOf[pt.key] ?? ""}</span></li>)}
                {data.parts.length > 16 && <li className="text-muted" style={{ fontSize: fs * 0.8 }}>and {data.parts.length - 16} more</li>}
                {data.cites.length > 0 && <li className="flex justify-between gap-2 border-b border-line pb-1"><span>{data.parts.length + 1}. Passages I kept</span><span className="font-sans text-muted" style={{ fontSize: fs * 0.75 }}>{startOf.cites ?? ""}</span></li>}
              </ol>
            </div>
          )}
          {p.kind === "flow" && p.pieces.map((x, k) => <BlockView key={k} b={blocks[x.b]} text={x.text} fs={fs} />)}
        </div>
        {folio !== null && <div className="absolute inset-x-0 text-center font-sans text-muted" style={{ bottom: 14, fontSize: fs * 0.65 }}>{folio}</div>}
      </div>
    );
  };

  // What's on show, and the leaf that turns.
  const leftOf = (s: number) => (s === 0 ? null : 2 * s - 1);
  const rightOf = (s: number) => (s === 0 ? 0 : 2 * s < pages.length ? 2 * s : null);
  const scale = width ? Math.min(single ? 1.2 : 1, (width - (single ? 0 : 0)) / (single ? W : 2 * W)) : 1;

  let stage: ReactNode;
  if (single) {
    const base = turning === 1 ? at + 1 : at;
    const leaf = turning === 1 ? at : turning === -1 ? at - 1 : null;
    stage = (
      <div className="relative" style={{ width: W, height: H, perspective: 1400 }}>
        <div className="absolute inset-0 shadow-[0_18px_30px_-18px_rgba(0,0,0,.45)]">{pageNode(base, "s")}</div>
        {leaf !== null && <div className={`bic-leaf absolute inset-0 ${turning === 1 ? "lift-fwd" : "lift-back"}`} style={{ transformOrigin: "0 50%" }} onAnimationEnd={done}>{pageNode(leaf, "s")}</div>}
      </div>
    );
  } else {
    const s = at;
    const baseL = turning === -1 ? leftOf(s - 1) : leftOf(s);
    const baseR = turning === 1 ? rightOf(s + 1) : rightOf(s);
    stage = (
      <div className="relative flex" style={{ width: 2 * W, height: H, perspective: 2200 }}>
        <div className={baseL === null ? "" : "shadow-[0_24px_34px_-22px_rgba(0,0,0,.5)]"}>{pageNode(baseL, "l")}</div>
        <div className={baseR === null ? "" : "shadow-[0_24px_34px_-22px_rgba(0,0,0,.5)]"}>{pageNode(baseR, "r")}</div>
        {turning === 1 && (
          <div className="bic-leaf turn-fwd absolute top-0" style={{ left: W, width: W, height: H, transformOrigin: "0 50%" }} onAnimationEnd={done}>
            <div className="bic-face absolute inset-0">{pageNode(rightOf(s), "r")}</div>
            <div className="bic-face absolute inset-0" style={{ transform: "rotateY(180deg)" }}>{pageNode(leftOf(s + 1), "l")}</div>
          </div>
        )}
        {turning === -1 && (
          <div className="bic-leaf turn-back absolute top-0" style={{ left: 0, width: W, height: H, transformOrigin: "100% 50%" }} onAnimationEnd={done}>
            <div className="bic-face absolute inset-0">{pageNode(leftOf(s), "l")}</div>
            <div className="bic-face absolute inset-0" style={{ transform: "rotateY(180deg)" }}>{pageNode(rightOf(s - 1), "r")}</div>
          </div>
        )}
      </div>
    );
  }

  // Tap, swipe and keys.
  const down = useRef<{ x: number; y: number } | null>(null);
  const onDown = (e: React.PointerEvent) => { down.current = { x: e.clientX, y: e.clientY }; };
  const onUp = (e: React.PointerEvent) => {
    const d = down.current; down.current = null; if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - d.y)) { go(dx < 0 ? 1 : -1); return; }
    if (Math.abs(dx) < 8) { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); go(e.clientX - r.left > r.width * (single ? 0.4 : 0.5) ? 1 : -1); }
  };
  const showing = single ? [at] : [leftOf(at), rightOf(at)].filter((x): x is number => x !== null);
  const label = (i: number) => { const p = pages[i]; return p.kind === "cover" ? "the front cover" : p.kind === "back" ? "the back cover" : `page ${i}`; };
  const where = showing.length === 2 ? `Pages ${showing[0]}–${showing[1]}` : showing[0] !== undefined ? label(showing[0]).replace(/^./, (c) => c.toUpperCase()) : "";
  const stops: { label: string; page: number }[] = [{ label: "Front cover", page: 0 }, { label: "Contents", page: pages.findIndex((p) => p.kind === "contents") },
    ...(startOf.Foreword ? [{ label: "Foreword", page: startOf.Foreword }] : []),
    ...data.parts.filter((p) => startOf[p.key] !== undefined).map((p, k) => ({ label: `${k + 1}. ${p.title}`, page: startOf[p.key] })),
    ...(startOf.cites ? [{ label: "Passages I kept", page: startOf.cites }] : []), { label: "Back cover", page: pages.length - 1 }];

  return (
    <div className="flex flex-col items-center gap-4" data-testid="live-book" data-pages={pages.length} data-at={at} data-single={single ? "1" : "0"}>
      {/* The hidden copy the pages are measured from. */}
      <div aria-hidden="true" ref={probe} className="pointer-events-none invisible absolute left-[-9999px] top-0 text-ink" style={{ width: W - 2 * PAD.x }}>
        {blocks.map((b, i) => <div key={i} ref={(el) => { measureRefs.current[i] = el; }} className="flow-root"><BlockView b={b} fs={fs} /></div>)}
      </div>
      <div ref={box} className="w-full">
        <div className="mx-auto" style={{ width: (single ? W : 2 * W) * scale, height: H * scale }}>
          <div role="region" aria-roledescription="book" aria-label={`Your book: ${where}. Use the arrow keys to turn the pages.`} tabIndex={0}
            className="origin-top-left cursor-pointer select-none outline-offset-4 [touch-action:pan-y]" style={{ transform: `scale(${scale})`, width: single ? W : 2 * W }}
            onPointerDown={onDown} onPointerUp={onUp} onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); } }}
            data-testid="live-stage" key={toggle}>
            {stage}
          </div>
        </div>
      </div>
      <div className="flex w-full max-w-[680px] flex-wrap items-center justify-center gap-3">
        <button type="button" className="min-h-10 border border-line bg-card px-4 text-sm hover:bg-hover disabled:opacity-30" onClick={() => go(-1)} disabled={at === 0} data-testid="live-prev">‹ Back a page</button>
        <span className="min-w-[8rem] text-center text-[13px] text-muted" aria-live="polite" data-testid="live-where">{where} of {pages.length - 1}</span>
        <button type="button" className="min-h-10 border border-line bg-card px-4 text-sm hover:bg-hover disabled:opacity-30" onClick={() => go(1)} disabled={at >= max} data-testid="live-next">Turn the page ›</button>
        <label className="flex items-center gap-2 text-[13px] text-ink2">Go to
          <select className="min-h-10 max-w-[12rem] border border-line bg-card px-2 text-sm" value="" onChange={(e) => e.target.value !== "" && jump(Number(e.target.value))} data-testid="live-goto">
            <option value="">Choose…</option>
            {stops.filter((x) => x.page >= 0).map((x) => <option key={x.label + x.page} value={x.page}>{x.label}</option>)}
          </select>
        </label>
      </div>
    </div>
  );
}

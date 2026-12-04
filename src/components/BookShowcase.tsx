"use client";
// The commonplace book, shown as a book (owner, 4 Dec 2026): before printing, the page shows what the person will
// get. A book drawn in CSS that turns (front, spine, back, drag to turn), and an open spread with one of their own
// notes typeset as it prints. Everything comes from their own Studio, so it is their book, not a stock picture.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Mark } from "@/components/Logo";
import { PILLARS } from "@/lib/content";

export type BookFacts = {
  title: string; name: string; notes: number; pillars: number; span: string; pages: number; cites: number;
  parts: { title: string; count: number }[];
  sample?: { kicker: string; title: string; body: string; source?: string; colour: string; poem?: boolean };
  year: string; colours: string[]; empty: boolean;
  subtitle?: string; backLine?: string; theme?: CoverTheme;
};
export type CoverTheme = { id: string; name: string; bg: string; edge: string; text: string; soft: string; chip: string };
/** Cover colours: brand colours only, so every book looks well made. */
export const COVERS: CoverTheme[] = [
  { id: "forest", name: "Forest green", bg: "#1b4332", edge: "#14352a", text: "#f3efe3", soft: "#cfe0d5", chip: "#f3efe3" },
  { id: "ink", name: "Ink", bg: "#1f1f23", edge: "#141416", text: "#f1ede4", soft: "#c9c6bd", chip: "#f1ede4" },
  { id: "sienna", name: "Sienna", bg: "#7c2d12", edge: "#5f220d", text: "#f8efe4", soft: "#f0cdb6", chip: "#f8efe4" },
  { id: "cream", name: "Cream", bg: "#ece3cf", edge: "#d6cab0", text: "#1b4332", soft: "#4f5f55", chip: "#fbf8ef" },
];
const themeOf = (f: BookFacts) => f.theme ?? COVERS[0];

const VIEWS = [["front", "Front", 28], ["spine", "Spine", 72], ["back", "Back", 208], ["edge", "Pages", -58]] as const;

export function Cover({ f, flat }: { f: BookFacts; flat?: boolean }) {
  const t = themeOf(f);
  return (
    <div className="relative flex h-full flex-col justify-between p-6" style={{ color: t.text, background: flat ? undefined : t.bg }}>
      <div className="flex items-center justify-between"><span className="rounded-[2px] p-1" style={{ background: t.chip }}><Mark size={26} /></span><span className="font-sans text-[9px] uppercase tracking-[0.22em]" style={{ color: t.soft }}>{f.year}</span></div>
      <div>
        <div className="mb-3 h-px w-10 bg-[#c9a961]" />
        <div className="mb-2 font-sans text-[9px] uppercase tracking-[0.24em]" style={{ color: t.soft }}>A commonplace book</div>
        <div className="font-serif text-[30px] leading-[1.02] tracking-[-0.01em]" data-testid="cover-title">{f.title}</div>
        <div className="mt-3 font-serif text-[13px] italic" style={{ color: t.soft }}>{f.subtitle || (f.empty ? "Your notes, gathered and bound" : `${f.notes} ${f.notes === 1 ? "note" : "notes"} across ${f.pillars} ${f.pillars === 1 ? "pillar" : "pillars"}`)}</div>
      </div>
      <div>
        <div className="mb-3 flex h-1.5 overflow-hidden">{f.colours.map((c) => <span key={c} className="flex-1" style={{ background: c }} />)}</div>
        <div className="font-sans text-[9px] uppercase tracking-[0.2em]" style={{ color: t.soft }}>Best in Class</div>
      </div>
    </div>
  );
}

export function Back({ f, flat }: { f: BookFacts; flat?: boolean }) {
  const t = themeOf(f);
  return (
    <div className="relative flex h-full flex-col justify-between p-6" style={{ color: t.text, background: flat ? undefined : t.bg }}>
      <p className="line-clamp-[8] font-serif text-[14px] italic leading-snug" data-testid="back-line">“{f.backLine || "A commonplace book is what you keep of what you read, so that what you read keeps you."}”</p>
      <div className="font-sans text-[10px] leading-relaxed" style={{ color: t.soft }}>
        <div className="mb-2 h-px w-10 bg-[#c9a961]" />
        {f.empty ? <p>Every note you write in My Studio, set in type, arranged by pillar, issue or date.</p> : <>
          <p>{f.notes} {f.notes === 1 ? "note" : "notes"}{f.cites ? `, ${f.cites} kept ${f.cites === 1 ? "passage" : "passages"}` : ""}.</p>
          <p>{f.parts.length} {f.parts.length === 1 ? "part" : "parts"}, about {f.pages} pages.</p>
          {f.span && <p>Written {f.span}.</p>}
        </>}
      </div>
      <div className="flex items-end justify-between">
        <span className="font-sans text-[9px] uppercase tracking-[0.2em]" style={{ color: t.soft }}>Made by hand, not by a feed</span>
        <span className="rounded-[2px] p-1" style={{ background: t.chip }}><Mark size={20} /></span>
      </div>
    </div>
  );
}

const CLOTH = `url("data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="1.4 0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0"/></filter><rect width="160" height="160" filter="url(#n)"/></svg>')}")`;
const PAPER_EDGE = [
  "linear-gradient(180deg,rgba(0,0,0,.18),transparent 7%,transparent 93%,rgba(0,0,0,.18))",
  "repeating-linear-gradient(90deg,rgba(120,105,80,.20) 0 1px,transparent 1px 2.3px)",
  "repeating-linear-gradient(90deg,rgba(255,255,255,.5) 0 1px,transparent 1px 3.7px)",
  "repeating-linear-gradient(90deg,rgba(90,80,60,.10) 0 1px,transparent 1px 6.1px)",
  "#f3eddd",
].join(",");
const PAPER_TOP = PAPER_EDGE.replace("180deg", "90deg");

/** The book itself, built like a real one: boards that overhang the pages, a rounded spine (hardback) or a square one
 * (paperback), cloth or matte card, page edges and light that changes as it turns. Drag (or the buttons) to turn it. */
export function TurningBook({ f, binding = "hardback", ratio = 1.414 }: { f: BookFacts; binding?: "hardback" | "paperback"; ratio?: number }) {
  const hard = binding === "hardback";
  const w = 230, h = Math.round(Math.min(360, w * ratio));
  const D = Math.min(52, (hard ? 22 : 12) + Math.round(f.pages / 5)); // thicker with more pages
  const b = hard ? 3 : 1, ov = hard ? 5 : 0; // board thickness, overhang
  const [angle, setAngle] = useState(28);
  const [still, setStill] = useState(false);
  const [desk, setDesk] = useState(true);
  const drag = useRef<{ x: number; a: number } | null>(null);
  useEffect(() => { setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  const face = (st: CSSProperties): CSSProperties => ({ position: "absolute", backfaceVisibility: "hidden", ...st });
  const rad = (angle * Math.PI) / 180;
  const shine = (side: 1 | -1) => { const c = Math.cos(rad) * side, sn = Math.sin(rad) * side; return `linear-gradient(${100 + sn * 30}deg,rgba(255,255,255,${Math.max(0, 0.10 + c * 0.08).toFixed(3)}),transparent 45%,rgba(0,0,0,${Math.max(0, 0.18 - c * 0.12).toFixed(3)}))`; };
  const th = themeOf(f);
  const coverSurface = hard ? `${CLOTH}, ${th.bg}` : th.bg;
  const tz = (z: number) => `translateZ(${z}px)`;

  // The spine: hardback = a curve of thin strips; paperback = one flat face.
  const segs = hard ? 12 : 1;
  const bulge = hard ? Math.min(9, D * 0.22) : 0;
  const pts = Array.from({ length: segs + 1 }, (_, i) => { const t = -Math.PI / 2 + (Math.PI * i) / segs; return { x: -w / 2 - bulge * Math.cos(t), z: (D / 2) * Math.sin(t) }; });
  const strips = pts.slice(1).map((q, i) => {
    const a = pts[i], dx = q.x - a.x, dz = q.z - a.z, len = Math.hypot(dx, dz);
    let nx = dz, nz = -dx; if (nx > 0) { nx = -nx; nz = -nz; }
    return { cx: (a.x + q.x) / 2, cz: (a.z + q.z) / 2, len, phi: (Math.atan2(nx, nz) * 180) / Math.PI, t: -Math.PI / 2 + (Math.PI * (i + 0.5)) / segs };
  });
  const spineLen = hard ? strips.reduce((t, x) => t + x.len, 0) : D;
  let off = 0;

  const spineArt = (
    <div className="flex h-full flex-col items-center justify-between py-5" style={{ width: spineLen }}>
      {hard ? <span className="h-px w-5 bg-[#c9a961] opacity-80" /> : <span className="h-px w-4 bg-[#c9a961]" />}
      <span className="whitespace-nowrap font-serif text-[13px]" style={{ color: th.text, writingMode: "vertical-rl", textShadow: hard ? "0 -0.5px 0 rgba(0,0,0,.5)" : undefined }}>{f.title}</span>
      <span className="rounded-[2px] p-0.5 opacity-95" style={{ background: th.chip }}><Mark size={14} /></span>
    </div>
  );

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className={`relative flex h-[420px] w-full touch-pan-y items-center justify-center overflow-hidden ${desk ? "rounded-[3px]" : ""}`} style={{ perspective: 1500, background: desk ? "linear-gradient(180deg,#ece6da 0%,#e4dccd 58%,transparent 58%), radial-gradient(120% 60% at 80% 0%,rgba(255,248,230,.9),transparent 60%)" : undefined }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, a: angle }; (e.target as Element).setPointerCapture?.(e.pointerId); }}
        onPointerMove={(e) => { if (drag.current) setAngle(drag.current.a + (e.clientX - drag.current.x) * 0.6); }}
        onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
        role="img" aria-label={`A picture of your printed ${binding}, “${f.title}”. Drag sideways to turn it.`} data-testid="book-3d" data-angle={Math.round(angle)} data-binding={binding}>
        {desk && <>
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 top-[58%]" style={{ background: "repeating-linear-gradient(178deg,rgba(90,60,30,.06) 0 2px,transparent 2px 9px), repeating-linear-gradient(181deg,rgba(255,255,255,.08) 0 1px,transparent 1px 13px), linear-gradient(180deg,#b98d5f,#a77b4f 60%,#946b43)" }} />
          <div aria-hidden="true" className="absolute inset-x-0 top-[58%] h-[3px] bg-[#7d5a37]/60" />
          <div aria-hidden="true" className="absolute right-[6%] top-[8%] h-[46%] w-[26%] rounded-[2px] border-[6px] border-[#f4efe6] bg-[linear-gradient(160deg,#dfe9ee,#c9d8df)] opacity-70 shadow-[inset_0_0_30px_rgba(255,255,255,.7)]" />
        </>}
        <div aria-hidden="true" className="absolute left-1/2 h-8 -translate-x-1/2 rounded-[50%] bg-black/40 blur-[14px]" style={{ width: w * 0.9 + Math.abs(Math.sin(rad)) * D, top: `calc(50% + ${h / 2 - 14}px)` }} />
        <div style={{ width: w, height: h, position: "relative", transformStyle: "preserve-3d", transform: `rotateX(-6deg) rotateY(${angle}deg)`, transition: drag.current || still ? "none" : "transform 900ms cubic-bezier(.2,.7,.2,1)", cursor: "grab" }}>
          {/* front board */}
          <div style={face({ inset: 0, transform: tz(D / 2), background: coverSurface, borderRadius: hard ? "0 2px 2px 0" : 0, overflow: "hidden" })}>
            <Cover f={f} flat />
            <div className="pointer-events-none absolute inset-0" style={{ background: shine(1) }} />
            {hard && <div className="pointer-events-none absolute inset-y-0 left-[9px] w-[5px]" style={{ background: "linear-gradient(90deg,rgba(0,0,0,.35),rgba(255,255,255,.10) 60%,rgba(0,0,0,.15))" }} />}
            {!hard && <div className="pointer-events-none absolute inset-y-0 left-[7px] w-px bg-black/25" />}
          </div>
          {/* back board */}
          <div style={face({ inset: 0, transform: `rotateY(180deg) ${tz(D / 2)}`, background: coverSurface, overflow: "hidden" })}>
            <Back f={f} flat />
            <div className="pointer-events-none absolute inset-0" style={{ background: shine(-1) }} />
            {hard && <div className="pointer-events-none absolute inset-y-0 right-[9px] w-[5px]" style={{ background: "linear-gradient(270deg,rgba(0,0,0,.35),rgba(255,255,255,.10) 60%,rgba(0,0,0,.15))" }} />}
          </div>
          {/* spine */}
          {hard ? strips.map((st, i) => { const o = off; off += st.len; const shade = 0.08 + Math.abs(Math.sin(st.t)) * 0.30 + Math.max(0, -Math.cos(rad + st.t)) * 0.12; return (
            <div key={i} style={face({ width: st.len + 0.6, height: h, left: (w - st.len) / 2, transform: `translateX(${st.cx}px) ${tz(st.cz)} rotateY(${st.phi}deg)`, background: coverSurface, overflow: "hidden" })}>
              <div style={{ position: "absolute", top: 0, left: -o, height: "100%" }}>{spineArt}</div>
              <div className="absolute inset-0" style={{ background: `rgba(0,0,0,${shade.toFixed(3)})` }} />
            </div>); })
            : <div style={face({ width: D, height: h, left: (w - D) / 2, transform: `rotateY(-90deg) ${tz(w / 2)}`, background: coverSurface, overflow: "hidden" })}>{spineArt}<div className="absolute inset-0" style={{ background: shine(-1) }} /></div>}
          {/* page block: fore-edge, head and tail, set in from the boards */}
          <div style={face({ width: D - 2 * b, height: h - 2 * ov, top: ov, left: (w - (D - 2 * b)) / 2, transform: `rotateY(90deg) ${tz(w / 2 - ov)}`, background: PAPER_EDGE })} />
          <div style={face({ width: w - ov - 1, height: D - 2 * b, left: 1, top: (h - (D - 2 * b)) / 2, transform: `rotateX(90deg) ${tz(h / 2 - ov)}`, background: PAPER_TOP })} />
          <div style={face({ width: w - ov - 1, height: D - 2 * b, left: 1, top: (h - (D - 2 * b)) / 2, transform: `rotateX(-90deg) ${tz(h / 2 - ov)}`, background: PAPER_TOP })} />
          {/* board edges (the thickness of the covers) */}
          {[1, -1].map((side) => <div key={`r${side}`} style={face({ width: b, height: h, left: (w - b) / 2, transform: `${tz(side * (D / 2 - b / 2))} rotateY(90deg) ${tz(w / 2)}`, background: th.edge })} />)}
          {[1, -1].flatMap((side) => [90, -90].map((rx) => <div key={`t${side}${rx}`} style={face({ width: w, height: b, top: (h - b) / 2, transform: `${tz(side * (D / 2 - b / 2))} rotateX(${rx}deg) ${tz(h / 2)}`, background: th.edge })} />))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Turn the book">
        {VIEWS.map(([id, label, a]) => (
          <button key={id} type="button" data-testid={`book-view-${id}`} className="min-h-10 rounded-[2px] border border-line bg-card px-4 text-sm text-ink2 hover:bg-hover" onClick={() => setAngle(a)}>{label}</button>
        ))}
        <button type="button" aria-pressed={desk} className="min-h-10 px-3 text-sm text-muted underline underline-offset-4 hover:text-ink" onClick={() => setDesk((d) => !d)}>{desk ? "Plain background" : "On a desk"}</button>
      </div>
      <p className="text-[12px] text-muted">Drag the book to turn it.</p>
    </div>
  );
}

/** Two pages lying open: the contents on the left, one of their notes on the right. */
export function OpenSpread({ f }: { f: BookFacts }) {
  const s = f.sample;
  return (
    <div className="mx-auto w-full max-w-[600px]" style={{ perspective: 1600 }}>
      <div className="grid grid-cols-2 shadow-[0_30px_40px_-20px_rgba(0,0,0,.35)]" style={{ transform: "rotateX(14deg)", transformOrigin: "50% 100%" }} data-testid="book-spread">
        <div className="relative aspect-[1/1.414] overflow-hidden bg-[#fbf8ef] p-[7%] font-serif text-ink" style={{ backgroundImage: "linear-gradient(90deg,transparent 88%,rgba(0,0,0,.10))" }}>
          <div className="mb-[8%] font-sans text-[clamp(6px,1.3vw,9px)] uppercase tracking-[0.2em] text-muted">Contents</div>
          <ol className="flex flex-col gap-[0.5em] text-[clamp(8px,1.9vw,14px)]">
            {(f.parts.length ? f.parts : [{ title: "Philosophy", count: 0 }, { title: "Psychology", count: 0 }, { title: "Science", count: 0 }]).slice(0, 7).map((p, i) => (
              <li key={p.title} className="flex justify-between gap-2 border-b border-line pb-[0.3em]"><span className="truncate">{i + 1}. {p.title}</span>{p.count > 0 && <span className="font-sans text-[0.75em] text-muted">{p.count}</span>}</li>
            ))}
          </ol>
          <div className="absolute bottom-[4%] left-0 right-0 text-center font-sans text-[clamp(6px,1.2vw,8px)] text-muted">ii</div>
        </div>
        <div className="relative aspect-[1/1.414] overflow-hidden bg-[#fbf8ef] p-[7%] font-serif text-ink" style={{ backgroundImage: "linear-gradient(270deg,transparent 88%,rgba(0,0,0,.10))" }}>
          <div className="mb-[2%] font-sans text-[clamp(6px,1.2vw,8px)] uppercase tracking-[0.14em]" style={{ color: s?.colour ?? "#63625D" }}>{s?.kicker ?? "Written · 4 December"}</div>
          <div className="mb-[4%] text-[clamp(11px,2.4vw,19px)] leading-snug">{s?.title ?? "Your first note will sit here"}</div>
          <p className={`line-clamp-[12] whitespace-pre-line text-[clamp(7px,1.6vw,12px)] leading-[1.65] ${s?.poem ? "pl-[6%] italic" : ""}`}>{s?.body ?? "Set in the same type as the site, with room to breathe. Sketches sit in the page at their full width, voice notes come with their transcripts, and the passages you cited are gathered at the back."}</p>
          {s?.source && <p className="mt-[4%] font-sans text-[clamp(6px,1.2vw,8px)] text-muted">In response to “{s.source}”</p>}
          <div className="absolute bottom-[4%] left-0 right-0 text-center font-sans text-[clamp(6px,1.2vw,8px)] text-muted">1</div>
        </div>
      </div>
    </div>
  );
}

export const COVER_COLOURS = PILLARS.map((p) => p.colour);

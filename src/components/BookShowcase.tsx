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
};

const W = 230, H = 325; // A4 shape (1 : 1.414)
const VIEWS = [["front", "Front", 26], ["spine", "Spine", 68], ["back", "Back", 206], ["edge", "Pages", -60]] as const;

function Cover({ f }: { f: BookFacts }) {
  return (
    <div className="flex h-full flex-col justify-between bg-[#1b4332] p-6 text-[#f3efe3]">
      <div className="flex items-center justify-between"><span className="rounded-[2px] bg-[#f3efe3] p-1"><Mark size={26} /></span><span className="font-sans text-[9px] uppercase tracking-[0.22em] text-[#cfe0d5]">{f.year}</span></div>
      <div>
        <div className="mb-3 h-px w-10 bg-[#c9a961]" />
        <div className="mb-2 font-sans text-[9px] uppercase tracking-[0.24em] text-[#cfe0d5]">A commonplace book</div>
        <div className="font-serif text-[30px] leading-[1.02] tracking-[-0.01em]">{f.title}</div>
        <div className="mt-3 font-serif text-[13px] italic text-[#cfe0d5]">{f.empty ? "Your notes, gathered and bound" : `${f.notes} ${f.notes === 1 ? "note" : "notes"} across ${f.pillars} ${f.pillars === 1 ? "pillar" : "pillars"}`}</div>
      </div>
      <div>
        <div className="mb-3 flex h-1.5 overflow-hidden">{f.colours.map((c) => <span key={c} className="flex-1" style={{ background: c }} />)}</div>
        <div className="font-sans text-[9px] uppercase tracking-[0.2em] text-[#cfe0d5]">Best in Class</div>
      </div>
    </div>
  );
}

function Back({ f }: { f: BookFacts }) {
  return (
    <div className="flex h-full flex-col justify-between bg-[#1b4332] p-6 text-[#f3efe3]">
      <p className="font-serif text-[14px] italic leading-snug">“A commonplace book is what you keep of what you read, so that what you read keeps you.”</p>
      <div className="font-sans text-[10px] leading-relaxed text-[#cfe0d5]">
        <div className="mb-2 h-px w-10 bg-[#c9a961]" />
        {f.empty ? <p>Every note you write in My Studio, set in type, arranged by pillar, issue or date.</p> : <>
          <p>{f.notes} {f.notes === 1 ? "note" : "notes"}{f.cites ? `, ${f.cites} kept ${f.cites === 1 ? "passage" : "passages"}` : ""}.</p>
          <p>{f.parts.length} {f.parts.length === 1 ? "part" : "parts"}, about {f.pages} A4 pages.</p>
          {f.span && <p>Written {f.span}.</p>}
        </>}
      </div>
      <div className="flex items-end justify-between">
        <span className="font-sans text-[9px] uppercase tracking-[0.2em] text-[#cfe0d5]">Made by hand, not by a feed</span>
        <span className="rounded-[2px] bg-[#f3efe3] p-1"><Mark size={20} /></span>
      </div>
    </div>
  );
}

/** The book itself: six faces in 3D. Drag (or use the buttons) to turn it. */
export function TurningBook({ f }: { f: BookFacts }) {
  const D = Math.min(48, 24 + Math.round(f.pages / 4)); // thicker with more pages
  const [angle, setAngle] = useState(26);
  const [still, setStill] = useState(false);
  const drag = useRef<{ x: number; a: number } | null>(null);
  useEffect(() => { setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  const face = (s: CSSProperties): CSSProperties => ({ position: "absolute", backfaceVisibility: "hidden", ...s });
  const edge = "repeating-linear-gradient(90deg,#f6f2e7 0 2px,#e2dccb 2px 3px)";
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative flex h-[400px] w-full touch-pan-y items-center justify-center" style={{ perspective: 1400 }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, a: angle }; (e.target as Element).setPointerCapture?.(e.pointerId); }}
        onPointerMove={(e) => { if (drag.current) setAngle(drag.current.a + (e.clientX - drag.current.x) * 0.6); }}
        onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
        role="img" aria-label={`A drawing of your printed book, “${f.title}”. Drag sideways to turn it.`} data-testid="book-3d" data-angle={Math.round(angle)}>
        <div className="absolute bottom-6 h-6 w-[260px] rounded-[50%] bg-black/25 blur-xl" aria-hidden="true" />
        <div style={{ width: W, height: H, position: "relative", transformStyle: "preserve-3d", transform: `rotateX(-8deg) rotateY(${angle}deg)`, transition: drag.current || still ? "none" : "transform 900ms cubic-bezier(.2,.7,.2,1)", cursor: "grab" }}>
          <div style={face({ inset: 0, transform: `translateZ(${D / 2}px)`, boxShadow: "inset 4px 0 6px rgba(0,0,0,.25)" })}><Cover f={f} /></div>
          <div style={face({ inset: 0, transform: `rotateY(180deg) translateZ(${D / 2}px)` })}><Back f={f} /></div>
          <div style={face({ width: D, height: H, left: (W - D) / 2, transform: `rotateY(-90deg) translateZ(${W / 2}px)`, background: "linear-gradient(90deg,#123024,#1f4d3a 45%,#143326)" })}>
            <div className="flex h-full flex-col items-center justify-between py-4">
              <span className="h-px w-5 bg-[#c9a961]" />
              <span className="whitespace-nowrap font-serif text-[13px] text-[#f3efe3]" style={{ writingMode: "vertical-rl" }}>{f.title}</span>
              <span className="rounded-[2px] bg-[#f3efe3] p-0.5"><Mark size={14} /></span>
            </div>
          </div>
          <div style={face({ width: D - 4, height: H - 8, top: 4, left: (W - D + 4) / 2, transform: `rotateY(90deg) translateZ(${W / 2 - 3}px)`, background: edge })} />
          <div style={face({ width: W - 6, height: D - 4, left: 3, top: (H - D + 4) / 2, transform: `rotateX(90deg) translateZ(${H / 2 - 3}px)`, background: edge })} />
          <div style={face({ width: W - 6, height: D - 4, left: 3, top: (H - D + 4) / 2, transform: `rotateX(-90deg) translateZ(${H / 2 - 3}px)`, background: edge })} />
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Turn the book">
        {VIEWS.map(([id, label, a]) => (
          <button key={id} type="button" data-testid={`book-view-${id}`} className="min-h-10 rounded-[2px] border border-line bg-card px-4 text-sm text-ink2 hover:bg-hover" onClick={() => setAngle(a)}>{label}</button>
        ))}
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

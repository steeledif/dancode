"use client";
// One browsing pattern for the Living Library, The Commons and Classes (docs/ARCHITECTURE.md §9.2).
import { PILLARS, type PillarId } from "@/lib/content";
import { GlyphMark, chipClass, tint } from "./ui";
import { Motif, PILLAR_MOTIF } from "./Motifs";
import { useBench } from "@/lib/bench";
import { FilmSpot } from "./Embed";

export type View = "pillar" | "topic";
export type Browse = { view: View; pillar: PillarId | "all"; newest: boolean; q: string };
export const START_BROWSE: Browse = { view: "topic", pillar: "all", newest: true, q: "" };

export function BrowseControls({ b, set, search = false, extra, order = ["Newest first ↓", "Oldest first ↑"], searchLabel = "Search topics…" }: {
  b: Browse; set: (b: Browse) => void; search?: boolean; extra?: React.ReactNode;
  /** Words for the order button: [first way, other way]. */ order?: [string, string]; searchLabel?: string;
}) {
  const pillarView = b.view === "pillar";
  return (
    <div className="mb-8 flex flex-col gap-4 border-y border-line py-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-[2px] border border-line" role="group" aria-label="View">
          {(["pillar", "topic"] as View[]).map((v) => (
            <button key={v} type="button" aria-pressed={b.view === v}
              onClick={() => set({ ...b, view: v, pillar: v === "pillar" && b.pillar === "all" ? "body" : b.pillar })}
              className={`min-h-10 px-4 text-[13px] font-medium ${b.view === v ? "bg-ink text-paper" : "text-ink hover:bg-hover"}`}>
              By {v}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {search && b.view === "topic" && (
            <input type="search" value={b.q} onChange={(e) => set({ ...b, q: e.target.value })} aria-label={searchLabel.replace("…", "")}
              placeholder={searchLabel} className="min-h-10 w-48 border border-line bg-card px-3 text-sm" />
          )}
          <button type="button" onClick={() => set({ ...b, newest: !b.newest })}
            className="min-h-10 border-b border-ink px-1 text-[13px]" aria-label={`${b.newest ? order[0] : order[1]}. Change order`}>
            {b.newest ? order[0] : order[1]}
          </button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={pillarView ? "Choose a pillar" : "Filter by pillar"}>
        <span className="w-full text-xs text-muted sm:w-auto sm:pr-2">{pillarView ? "Pillar" : "Only topics with"}</span>
        {!pillarView && (
          <button type="button" className={chipClass(b.pillar === "all")} aria-pressed={b.pillar === "all"} onClick={() => set({ ...b, pillar: "all" })}>All pillars</button>
        )}
        {PILLARS.map((p) => (
          <button key={p.id} type="button" aria-pressed={b.pillar === p.id} onClick={() => set({ ...b, pillar: p.id })}
            className={`${chipClass(b.pillar === p.id)} inline-flex items-center gap-1.5`}
            style={b.pillar === p.id ? { background: p.colour, borderColor: p.colour } : undefined}>
            <GlyphMark glyph={p.glyph} colour={b.pillar === p.id ? "#F8F7F4" : p.colour} size={9} />{p.short}
          </button>
        ))}
      </div>
      {extra}
    </div>
  );
}

/** The pillar's own header: tint band, glyph, name, line and introduction. */
export function PillarHeader({ id }: { id: PillarId }) {
  const p = PILLARS.find((x) => x.id === id)!;
  const tags = useBench().tags[id] ?? [];
  return (
    <div className="tint-bg relative isolate mb-8 border-t-4 px-5 py-6 sm:px-8 lg:pr-56" style={{ ...tint(p), borderColor: p.colour }}>
      <Motif name={PILLAR_MOTIF[p.id]} accent={p.id} className="absolute bottom-3 right-6 -z-10 hidden h-44 w-44 lg:block" />
      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: p.colour }}>
        <GlyphMark glyph={p.glyph} colour={p.colour} size={11} /> Pillar {p.n} of VI
      </div>
      <h2 className="mt-2 font-serif text-[30px] font-normal leading-tight">{p.name}</h2>
      <p className="mt-1 font-serif text-lg italic text-ink2">{p.line}</p>
      <FilmSpot title={`${p.name}: an introduction`} note="film coming" className="mt-4 max-w-md" />
      <div className="mt-4 grid gap-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <p className="pretty text-[15px] text-ink2">{p.intro}</p>
        <div>
          <p className="font-serif text-[17px] italic">{p.epi}</p>
          <p className="mt-1 text-xs text-muted">{p.epiBy}</p>
          {tags.length > 0 && <p className="mt-3 text-xs text-muted">Strands: {tags.join(" · ")}</p>}
        </div>
      </div>
    </div>
  );
}

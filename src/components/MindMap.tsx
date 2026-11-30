"use client";
// Mind Map (docs/ARCHITECTURE.md §11), migrated from the second Claude Design version's Knowledge Cartography.
// Works are points in their pillar's region, joined by their pairings and the editors' links.
// A point is explored once you've written a note about it; its neighbours come within reach; the rest stays faint.
import Link from "next/link";
import { useMemo, useState } from "react";
import { WORKS, pillarOf, type PillarId, type Work, type Note } from "@/lib/content";
import src from "@/lib/sample-source.json";
import { PreviewButton, VideoPlayer, useMedia } from "./Embed";

type State = "ex" | "near" | "fog";

// Hand-placed positions from the design (on a 1000 × 600 canvas). New works are placed automatically.
const PLACED = src.NODES as unknown as Record<string, [number, number]>;
const LINKS = src.EDGES as unknown as [string, string][];
const REGION: Record<PillarId, [number, number]> = {
  body: [210, 170], medicine: [270, 430], psychology: [560, 260], philosophy: [830, 180], history: [790, 470], frontier: [520, 520],
};
const LABELS: { id: PillarId; style: React.CSSProperties }[] = [
  { id: "body", style: { left: "3%", top: "4%" } },
  { id: "medicine", style: { left: "3%", bottom: "4%" } },
  { id: "psychology", style: { left: "46%", top: "4%" } },
  { id: "philosophy", style: { right: "3%", top: "4%" } },
  { id: "history", style: { right: "3%", bottom: "4%" } },
  { id: "frontier", style: { left: "44%", bottom: "4%" } },
];

function layout(works: Work[]) {
  const pos: Record<string, [number, number]> = {};
  const count: Partial<Record<PillarId, number>> = {};
  works.forEach((w) => {
    if (PLACED[w.id]) { pos[w.id] = PLACED[w.id]; return; }
    const k = (count[w.pillar] = (count[w.pillar] ?? 0) + 1);
    const [cx, cy] = REGION[w.pillar];
    const angle = k * 2.39996, r = 40 + 26 * Math.sqrt(k);
    pos[w.id] = [Math.min(940, Math.max(60, cx + r * Math.cos(angle))), Math.min(550, Math.max(60, cy + r * 0.7 * Math.sin(angle)))];
  });
  return pos;
}

export default function MindMap({ notes }: { notes: Note[] }) {
  const [sel, setSel] = useState<string | null>(null);
  const works = useMemo(() => Object.values(WORKS), []);
  const pos = useMemo(() => layout(works), [works]);
  const edges = useMemo(() => {
    const seen = new Set<string>(), out: [string, string][] = [];
    const add = (a: string, b: string) => {
      if (!pos[a] || !pos[b] || a === b) return;
      const k = [a, b].sort().join("|");
      if (!seen.has(k)) { seen.add(k); out.push([a, b]); }
    };
    LINKS.forEach(([a, b]) => add(a, b));
    works.forEach((w) => w.pairing && add(w.id, w.pairing.id));
    return out;
  }, [works, pos]);

  const explored = new Set(notes.map((n) => n.workId).filter((id) => pos[id]));
  const near = new Set<string>();
  edges.forEach(([a, b]) => {
    if (explored.has(a) && !explored.has(b)) near.add(b);
    if (explored.has(b) && !explored.has(a)) near.add(a);
  });
  const stateOf = (id: string): State => (explored.has(id) ? "ex" : near.has(id) ? "near" : "fog");
  const selected = sel ? WORKS[sel] : null;
  const neighbours = sel ? edges.filter((e) => e.includes(sel)).map((e) => (e[0] === sel ? e[1] : e[0])).filter((n) => explored.has(n)) : [];

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <p className="max-w-[600px] font-serif text-[18px] leading-normal text-ink2">
          Your private map. Places you’ve written about are charted; their neighbours come within reach; the rest stays faint until you walk towards it. Nothing to win, only somewhere to go next.
        </p>
        <div className="flex flex-wrap gap-5 text-[12.5px] text-muted">
          <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-ink" />Explored</span>
          <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full border-[1.5px] border-dashed border-ink" />Within reach</span>
          <span className="flex items-center gap-2 blur-[1.5px]"><span className="h-2.5 w-2.5 rounded-full border-[1.5px] border-muted" />Not yet charted</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 overflow-x-auto">
        <div className="relative aspect-[5/3] min-h-[360px] min-w-[600px] overflow-hidden border border-ink bg-[#FBFAF7]">
          {LABELS.map((l) => {
            const p = pillarOf(l.id);
            return <div key={l.id} className="absolute font-mono text-[10px] uppercase tracking-[0.1em] opacity-70" style={{ ...l.style, color: p.colour }}>{p.n} · {p.short}</div>;
          })}
          <svg viewBox="0 0 1000 600" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
            {edges.map(([a, b]) => {
              const k = (explored.has(a) ? 1 : 0) + (explored.has(b) ? 1 : 0);
              return (
                <line key={a + b} x1={pos[a][0]} y1={pos[a][1]} x2={pos[b][0]} y2={pos[b][1]}
                  stroke={k ? "#18181B" : "#6E6D68"} opacity={[0.07, 0.3, 0.55][k]} vectorEffect="non-scaling-stroke"
                  strokeDasharray={k === 2 ? undefined : "3 5"} style={{ transition: "opacity .8s" }} />
              );
            })}
          </svg>
          {works.map((w) => {
            const st = stateOf(w.id), p = pillarOf(w.pillar), on = sel === w.id;
            const [x, y] = pos[w.id];
            const label = st === "fog" ? "Uncharted" : w.title.length > 38 ? w.title.slice(0, 36) + "…" : w.title;
            return (
              <button key={w.id} type="button" onClick={() => setSel(w.id)} aria-pressed={on}
                aria-label={`${st === "fog" ? "Not yet charted" : w.title}: ${st === "ex" ? "explored" : st === "near" ? "within reach" : "not yet charted"}, ${p.name}`}
                className="absolute flex w-[110px] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5 text-center sm:w-[150px]"
                style={{ left: `${x / 10}%`, top: `${y / 6}%`, filter: st === "fog" ? "blur(3.5px)" : "none", opacity: st === "fog" ? 0.45 : st === "near" ? 0.8 : 1, transition: "filter .8s, opacity .8s" }}>
                <span className="rounded-full" style={{
                  width: st === "ex" ? 14 : 10, height: st === "ex" ? 14 : 10, background: st === "ex" ? p.colour : "#F8F7F4",
                  border: `1.5px ${st === "near" ? "dashed" : "solid"} ${p.colour}`, boxShadow: on ? `0 0 0 5px ${p.tint}` : "none",
                }} />
                <span className={`bg-paper/85 px-1 font-serif text-[12px] leading-tight text-ink sm:text-[14px] ${st === "near" ? "italic" : ""}`}>{label}</span>
              </button>
            );
          })}
        </div>
        </div>

        <aside className="border-t border-ink pt-4" aria-live="polite">
          {!selected && <p className="font-serif text-[17px] italic leading-normal text-muted">Select any point on the map. Places within reach can be opened; uncharted ones show only which pillar they sit in.</p>}
          {selected && (() => {
            const st = stateOf(selected.id), p = pillarOf(selected.pillar);
            return (
              <div className="grid gap-2.5">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.1em]" style={{ color: p.colour }}>
                  {{ ex: "Explored", near: "Within reach", fog: "Not yet charted" }[st]} · {p.name}
                </span>
                {st !== "fog" ? (
                  <>
                    <div className="font-serif text-2xl leading-tight">{selected.title}</div>
                    <div className="text-[13px] text-muted">{selected.by}</div>
                    <p className="font-serif text-base leading-normal text-ink2">{selected.mechanism.length > 180 ? selected.mechanism.slice(0, 178) + "…" : selected.mechanism}</p>
                    <MapMedia id={selected.id} />
                    <Link href={`/work/${selected.id}?via=topic`} className="mt-1 bg-green px-4 py-3 text-center text-[13.5px] text-paper hover:bg-green-dark">Walk there →</Link>
                  </>
                ) : (
                  <>
                    <div className="select-none font-serif text-2xl leading-tight blur-[4px]" aria-hidden="true">{selected.title}</div>
                    <p className="font-serif text-base leading-normal text-muted">Not yet charted. Write about a neighbouring work to bring it within reach.</p>
                  </>
                )}
                {neighbours.length > 0 && (
                  <div className="mt-2">
                    <div className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted">Reached from</div>
                    {neighbours.map((n) => (
                      <button key={n} type="button" onClick={() => setSel(n)} className="block py-1 text-left font-serif text-base text-green hover:text-ink">{WORKS[n].title}</button>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}
        </aside>
      </div>
      <p className="mt-4 text-[13px] text-muted">Private to you, and never compared with anyone else’s.</p>
    </div>
  );
}


function MapMedia({ id }: { id: string }) {
  const m = useMedia(id);
  if (!m) return null;
  return m.mins ? <VideoPlayer key={id} m={m} compact /> : <PreviewButton id={id} className="self-start" />;
}

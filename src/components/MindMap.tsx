"use client";
// Mind Map (docs/ARCHITECTURE.md §11): topics down, pillars across. A place lights up once you've written about it;
// its neighbours (same topic or same pillar) come within reach; the rest waits.
import Link from "next/link";
import { EDITORIALS, PILLARS, WORKS, type Note } from "@/lib/content";
import { GlyphMark } from "./ui";

export default function MindMap({ notes }: { notes: Note[] }) {
  const written = new Set(notes.map((n) => n.workId));
  const rows = EDITORIALS.filter((e) => e.status !== "planned").sort((a, b) => b.start.localeCompare(a.start));
  const cell = (topicId: string, pillar: string) => Object.values(WORKS).find((w) => w.topicId === topicId && w.pillar === pillar);
  const explored = (topicId: string, pillar: string) => { const w = cell(topicId, pillar); return !!w && written.has(w.id); };
  const reach = (topicId: string, pillar: string) =>
    PILLARS.some((p) => explored(topicId, p.id)) || rows.some((r) => explored(r.id, pillar));

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-separate border-spacing-1.5">
          <caption className="sr-only">Your Mind Map: topics against pillars</caption>
          <thead>
            <tr>
              <th className="w-44" />
              {PILLARS.map((p) => (
                <th key={p.id} scope="col" className="pb-1 text-left align-bottom text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: p.colour }}>
                  <span className="flex items-center gap-1.5"><GlyphMark glyph={p.glyph} colour={p.colour} size={9} />{p.short}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <th scope="row" className="pr-2 text-left align-middle font-serif text-[15px] font-normal leading-tight">{r.title}</th>
                {PILLARS.map((p) => {
                  const w = cell(r.id, p.id);
                  if (!w) return <td key={p.id} className="h-16" aria-label="No work here" />;
                  const ex = explored(r.id, p.id), near = !ex && reach(r.id, p.id);
                  const label = ex ? "Explored" : near ? "Within reach" : "Not yet explored";
                  return (
                    <td key={p.id} className="h-16 p-0 align-top">
                      <Link href={`/work/${w.id}?via=topic`} title={`${w.title}: ${label}`} aria-label={`${w.title}: ${label}`}
                        className={`flex h-full min-h-16 flex-col justify-between p-2 text-[11px] leading-tight ${ex ? "text-paper" : near ? "border border-dashed bg-card text-ink" : "plate text-muted"}`}
                        style={ex ? { background: p.colour } : near ? { borderColor: p.colour } : undefined}>
                        <span className="line-clamp-2">{ex || near ? w.title : "· · ·"}</span>
                        <span className={ex ? "opacity-80" : "text-muted"}>{label}</span>
                      </Link>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 max-w-2xl text-[13px] text-muted">
        A place lights up once you’ve written a note about it. Places next to it, in the same topic or the same pillar, come within reach. Nothing to win, only somewhere to go next. Your Mind Map is private and never compared with anyone else’s.
      </p>
    </div>
  );
}

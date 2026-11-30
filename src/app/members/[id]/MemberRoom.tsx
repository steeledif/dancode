"use client";
// A member's shared notes, read right here: their list beside the piece you opened, with previous and next.
import { useState } from "react";
import NoteReader from "@/components/NoteReader";
import { Kicker, PillarGlyph, SectionBar } from "@/components/ui";
import { useBench } from "@/lib/bench";
import { SHARED, dayMonth, pillarOf, done } from "@/lib/content";

export default function MemberRoom({ memberId, start }: { memberId: string; start?: string }) {
  const bench = useBench();
  const notes = SHARED.filter((n) => n.by === memberId && !bench.hidden.includes(n.id)).sort((a, b) => b.date.localeCompare(a.date));
  const [sel, setSel] = useState(start && notes.some((n) => n.id === start) ? start : notes[0]?.id);
  const cur = notes.find((n) => n.id === sel);
  if (notes.length === 0) return <p className="py-4 font-serif italic text-muted">Nothing shared yet.</p>;
  return (
    <section>
      <SectionBar colour={pillarOf(notes[0].pillar).colour} />
      <Kicker className="mb-5 border-b border-ink pb-2.5">Shared notes · {notes.length}</Kicker>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)]">
        <div className="flex flex-col">
          {notes.map((n) => {
            const on = n.id === cur?.id, p = pillarOf(n.pillar);
            return (
              <button key={n.id} type="button" onClick={() => setSel(n.id)} aria-current={on ? "true" : undefined}
                className={`flex w-full flex-col gap-1 border-b border-l-2 border-b-line px-4 py-4 text-left hover:bg-[#f2f0ea] ${on ? "bg-sheet" : "border-l-transparent"}`}
                style={on ? { borderLeftColor: p.colour } : undefined}>
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: p.colour }}><PillarGlyph id={n.pillar} />{done(n.format)} · {p.short}</span>
                <span className="font-serif text-xl leading-tight">{n.title}</span>
                <span className="text-xs text-muted">{dayMonth(n.date)}</span>
              </button>
            );
          })}
        </div>
        {cur && <NoteReader n={cur} showVisit={false} prev={notes[notes.indexOf(cur) - 1]} next={notes[notes.indexOf(cur) + 1]} onGo={setSel} />}
      </div>
    </section>
  );
}

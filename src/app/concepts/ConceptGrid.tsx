"use client";
// Concepts and context (owner, 4 Dec 2026): words as rows, contexts as columns. Each cell is what the word means in that
// context and how it's most often used there (Precise → Weaponised). Tap a cell to read it. The editor's draft.
import Link from "next/link";
import { useState } from "react";
import { CONCEPT_GRID, CONTEXTS, gradeOf, type ContextId } from "@/lib/reading";

export default function ConceptGrid() {
  const [at, setAt] = useState<{ c: string; x: ContextId } | null>({ c: CONCEPT_GRID[0].id, x: "engineering" });
  const concept = at ? CONCEPT_GRID.find((c) => c.id === at.c) : undefined;
  const cell = concept && at ? concept.senses[at.x] : undefined;
  const panel = concept && cell && at && (
    <div className="border border-ink bg-card p-5" data-testid="grid-panel" aria-live="polite">
      <div className="mb-1 flex flex-wrap items-baseline gap-x-3 gap-y-1"><span className="font-serif text-2xl">{concept.word}</span><span className="text-sm text-muted">in {CONTEXTS.find((x) => x.id === at.x)!.name.toLowerCase()}</span>
        <span className="ml-auto rounded-full px-2.5 py-0.5 text-xs font-medium text-white" style={{ background: gradeOf(cell.grade).colour }}>{gradeOf(cell.grade).name}</span></div>
      <p className="mb-2 text-[16px]">{cell.sense}</p>
      <p className="mb-3 font-serif text-[16px] italic text-ink2">{cell.example}</p>
      <p className="text-[13px] text-muted"><strong className="font-medium text-ink2">{gradeOf(cell.grade).name}:</strong> {gradeOf(cell.grade).line}</p>
      {concept.note && <p className="mt-3 border-t border-line pt-3 text-[14px] text-ink2">{concept.note}</p>}
    </div>
  );
  return (
    <div className="flex flex-col gap-5">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-[13px]" data-testid="concept-grid">
          <thead>
            <tr><th scope="col" className="sticky left-0 z-10 w-[104px] border-b border-ink bg-paper py-2 pr-2 font-medium sm:w-[130px]">Concept</th>
              {CONTEXTS.map((x) => <th key={x.id} scope="col" className="border-b border-ink px-1.5 py-2 font-medium">{x.name}</th>)}</tr>
          </thead>
          <tbody>
            {CONCEPT_GRID.map((c) => (
              <tr key={c.id} className="border-b border-line">
                <th scope="row" className="sticky left-0 z-10 bg-paper py-2 pr-2 align-top shadow-[6px_0_8px_-8px_rgba(0,0,0,.25)]"><span className="block font-serif text-[18px] font-normal">{c.word}</span><span className="hidden text-[12px] font-normal text-muted sm:block">{c.core}</span></th>
                {CONTEXTS.map((x) => { const s = c.senses[x.id]; const on = at?.c === c.id && at.x === x.id; return (
                  <td key={x.id} className="px-1 py-1.5 align-top">
                    {s ? <button type="button" onClick={() => setAt({ c: c.id, x: x.id })} aria-pressed={on} data-testid={`cell-${c.id}-${x.id}`}
                      className={`flex min-h-11 w-full flex-col items-start gap-0.5 border px-2 py-1.5 text-left hover:border-ink ${on ? "border-ink bg-card" : "border-line"}`}>
                      <span className="flex items-center gap-1.5 text-[11px] font-medium" style={{ color: gradeOf(s.grade).colour }}><span className="h-2 w-2 rounded-full" style={{ background: gradeOf(s.grade).colour }} />{gradeOf(s.grade).name}</span>
                      <span className="line-clamp-2 text-[12px] text-ink2">{s.sense}</span>
                    </button> : <span className="block min-h-11 border border-dashed border-line/70" aria-label="Not used in this context" />}
                  </td>
                ); })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="-mt-2 text-[12px] text-muted sm:hidden">Slide the table sideways to see every context.</p>
      {panel}
      <p className="text-[13px] text-muted">The grade is how the word is most often used in that context, not a verdict on anyone who uses it. These are the editor’s first drafts and will grow. <Link href="/reading#grades" className="text-green underline underline-offset-4">How the grades work</Link></p>
    </div>
  );
}

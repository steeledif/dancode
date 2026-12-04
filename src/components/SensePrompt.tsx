"use client";
// "Which sense do you mean?" (owner, 4 Dec 2026): a gentle nudge, never a block. When a note uses a word from the concept
// grid, it shows the senses that word has in different contexts, so the writer can choose theirs on purpose. Choosing
// can add a short "(in the … sense)" to the note; "Not now" hides it for that word. Nothing is checked or stored.
import Link from "next/link";
import { useState } from "react";
import { CONTEXTS, gradeOf, gridWordsIn, type ContextId } from "@/lib/reading";

export default function SensePrompt({ text, onAdd }: { text: string; onAdd?: (words: string) => void }) {
  const [hidden, setHidden] = useState<string[]>([]);
  const [chosen, setChosen] = useState<Record<string, ContextId>>({});
  const c = gridWordsIn(text).find((x) => !hidden.includes(x.id));
  if (!c) return null;
  const pick = chosen[c.id];
  const ctx = (x: ContextId) => CONTEXTS.find((y) => y.id === x)!.name.toLowerCase();
  return (
    <div className="border border-line bg-sheet px-4 py-3 text-[13px]" data-testid="sense-prompt" aria-live="polite">
      <div className="mb-2 flex items-baseline justify-between gap-3"><span>You used <strong className="font-medium">“{c.word.toLowerCase()}”</strong>. Which sense do you mean?</span>
        <button type="button" className="shrink-0 text-muted underline underline-offset-4 hover:text-ink" onClick={() => setHidden([...hidden, c.id])} data-testid="sense-hide">Not now</button></div>
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(c.senses) as ContextId[]).map((x) => (
          <button key={x} type="button" aria-pressed={pick === x} onClick={() => setChosen({ ...chosen, [c.id]: x })} title={c.senses[x]!.sense} data-testid={`sense-${x}`}
            className={`min-h-9 rounded-full border px-3 ${pick === x ? "border-green bg-green text-paper" : "border-chip hover:border-ink"}`}>{CONTEXTS.find((y) => y.id === x)!.name}</button>
        ))}
      </div>
      {pick && (
        <p className="mt-2 text-ink2">{c.senses[pick]!.sense} <span className="text-muted">In {ctx(pick)} it’s usually {gradeOf(c.senses[pick]!.grade).name.toLowerCase()}.</span>{" "}
          {onAdd && <button type="button" className="text-green underline underline-offset-4" onClick={() => { onAdd(` (“${c.word.toLowerCase()}” in the ${ctx(pick)} sense)`); setHidden([...hidden, c.id]); }} data-testid="sense-add">Add that to my note</button>}{" "}
          <Link href="/concepts" className="text-muted underline underline-offset-4">See every sense</Link></p>
      )}
    </div>
  );
}

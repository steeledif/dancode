import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/ui";
import ConceptGrid from "./ConceptGrid";
import { CLASSES, CONCEPTS, SHARED, WORKS, pillarOf } from "@/lib/content";

export const metadata: Metadata = { title: "Concepts and context", description: "The same word means different things in different places. Words as rows, contexts as columns, and how each use is graded; plus the big ideas that recur across the pillars." };

export default function ConceptsPage() {
  return (
    <main className="mx-auto max-w-[1000px] px-4 pb-24 pt-12 sm:px-8">
      <PageTitle kicker="Stewardship of words" title="Concepts and context">A concept is an idea held in a word. A context is where the word is used. The same word can mean something exact in one place and something loose, inflated or misleading in another.</PageTitle>
      <section className="mb-16" aria-labelledby="grid-h">
        <h2 id="grid-h" className="mb-4 font-serif text-[28px] font-normal">Words across contexts</h2>
        <ConceptGrid />
      </section>
      <h2 className="mb-2 font-serif text-[28px] font-normal">Threads across the pillars</h2>
      <p className="mb-6 text-[15px] text-ink2">Some ideas turn up in more than one pillar. Follow one across them, from the cell to the city.</p>
      <ul className="grid gap-5 sm:grid-cols-2">
        {CONCEPTS.map((c) => {
          const pillars = new Set([...c.works.map((w) => WORKS[w]?.pillar), ...c.classes.map((x) => CLASSES.find((y) => y.id === x)?.pillar), ...c.notes.map((n) => SHARED.find((y) => y.id === n)?.pillar)].filter(Boolean));
          return (
            <li key={c.id}>
              <Link href={`/concepts/${c.id}`} className="group flex h-full flex-col gap-2 border border-line bg-sheet p-5 hover:border-ink">
                <span className="font-serif text-2xl group-hover:underline group-hover:underline-offset-4">{c.name}</span>
                <span className="text-[15px] text-ink2">{c.line}</span>
                <span className="mt-auto flex flex-wrap gap-1.5 pt-2">{[...pillars].map((p) => <span key={p} className="h-2.5 w-2.5 rounded-full" style={{ background: pillarOf(p!).colour }} title={pillarOf(p!).name} />)}<span className="ml-1 text-xs text-muted">across {pillars.size} pillars</span></span>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}

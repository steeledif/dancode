import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { CLASSES, CONCEPTS, SHARED, WORKS, pillarOf } from "@/lib/content";

export const metadata: Metadata = { title: "Concept threads", description: "Big ideas that recur across the pillars, and everywhere each one appears." };

export default function ConceptsPage() {
  return (
    <main className="mx-auto max-w-[1000px] px-4 pb-24 pt-12 sm:px-8">
      <PageTitle kicker="Across, not down" title="Concept threads">Some ideas turn up in more than one pillar. Follow one across them, from the cell to the city.</PageTitle>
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

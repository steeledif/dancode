"use client";
// A Fellow's class made on this site (kept in the browser until accounts exist).
import Link from "next/link";
import { useBench, YOU } from "@/lib/bench";
import { classItem } from "@/lib/items";
import ItemView from "./ItemView";

export default function StoredClass({ id }: { id: string }) {
  const b = useBench();
  if (!b.ready) return <main className="mx-auto max-w-[760px] px-4 py-24 text-center text-muted">Loading…</main>;
  const item = classItem(id, { classes: b.allClasses, topics: b.allTopics, series: b.allSeries, fellowName: YOU.name });
  if (!item) {
    return (
      <main className="mx-auto max-w-[760px] px-4 py-24 text-center sm:px-8">
        <h1 className="font-serif text-4xl font-normal">This class isn’t on the shelves</h1>
        <p className="mt-3 text-muted">It may not be published yet, or it was made in another browser.</p>
        <Link href="/classroom?tab=classes" className="mt-6 inline-block text-green underline underline-offset-4">Back to Classes</Link>
      </main>
    );
  }
  return <ItemView key={id} item={item} />;
}

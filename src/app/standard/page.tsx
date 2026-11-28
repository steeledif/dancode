import type { Metadata } from "next";
import { PageTitle } from "@/components/ui";
import { EVIDENCE, type Evidence } from "@/lib/content";

export const metadata: Metadata = { title: "Editorial Standard" };

export default function StandardPage() {
  return (
    <main className="mx-auto max-w-[760px] px-4 pb-24 pt-12 sm:px-8">
      <PageTitle kicker="How we choose and check" title="Editorial Standard">
        Every work says how sure we are, who chose it and what was checked. Famous names get the same honest check as everyone else.
      </PageTitle>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em]">Evidence levels</h2>
      <dl className="mb-10">
        {([1, 2, 3, 4, 5] as Evidence[]).map((k) => (
          <div key={k} className="grid grid-cols-[110px_minmax(0,1fr)] gap-4 border-b border-line py-3.5">
            <dt><span className="font-mono">{EVIDENCE[k].m}</span><span className="block text-sm font-medium">{EVIDENCE[k].k}</span></dt>
            <dd className="font-serif text-[17px] text-ink2">{EVIDENCE[k].d}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-4 font-serif text-[18px] leading-relaxed text-ink2">
        <p><strong className="font-medium text-ink">The Frontier waits six weeks.</strong> Nothing enters it until six weeks after it was published, so the first replies and corrections can arrive.</p>
        <p><strong className="font-medium text-ink">Words that build.</strong> No fear, outrage or fatalism. We frame knowledge around how things work, care, agency and discovery.</p>
        <p><strong className="font-medium text-ink">A person decides.</strong> AI may suggest; nothing is published without the editor.</p>
      </div>
    </main>
  );
}

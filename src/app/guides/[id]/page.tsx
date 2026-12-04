import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PrintButton from "./PrintButton";
import { Mark } from "@/components/Logo";
import { DISCUSSION, EDITORIALS, WORKS, endOf, fullDate, pillarOf, worksOfEditorial } from "@/lib/content";

type Props = { params: Promise<{ id: string }> };
export function generateStaticParams() { return EDITORIALS.map((e) => ({ id: e.id })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params; const e = EDITORIALS.find((x) => x.id === id);
  return e ? { title: `Study guide: ${e.title}`, description: `A printable one-page guide for groups and schools: ${e.question}` } : { title: "Not found" };
}

// A printable one-page study guide per issue, for reading groups, book clubs and schools (owner, 4 Dec 2026).
export default async function GuidePage({ params }: Props) {
  const { id } = await params;
  const e = EDITORIALS.find((x) => x.id === id);
  if (!e) notFound();
  const d = DISCUSSION[e.id] ?? {};
  const works = worksOfEditorial(e);
  return (
    <main className="mx-auto max-w-[820px] px-4 pb-24 pt-10 sm:px-8 print:max-w-none print:p-0">
      <PrintButton />
      <article className="font-serif text-ink">
        <header className="mb-6 flex items-start justify-between gap-6 border-b-2 border-ink pb-4">
          <div>
            <div className="mb-1 font-sans text-[11px] uppercase tracking-[0.2em] text-muted">Study guide · for groups and schools · Issue {e.issue}</div>
            <h1 className="text-[34px] font-normal leading-tight print:text-[28px]">{e.title}</h1>
            <p className="text-xl italic text-green print:text-lg">{e.question}</p>
            <p className="mt-1 font-sans text-xs text-muted">{fullDate(e.start)} to {fullDate(endOf(e))} · {e.subtitle}</p>
          </div>
          <Mark size={34} />
        </header>
        {e.chapters.length > 0 ? (
          <ol className="flex flex-col gap-5 print:gap-3">
            {e.chapters.map((c) => (
              <li key={c.n} className="book-keep">
                <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-xl font-normal">{c.n}. {c.title}</h2><span className="font-sans text-xs text-muted">{c.weeks}</span></div>
                <p className="font-sans text-[13px] text-ink2">Read or watch: {c.works.map((w) => WORKS[w] ? `${WORKS[w].title} (${WORKS[w].by}, ${pillarOf(WORKS[w].pillar).short})` : w).join("; ")}</p>
                <ul className="mt-1.5 list-disc pl-5 text-[15px] leading-snug print:text-[13px]">{(d.chapters?.[c.n] ?? []).map((q) => <li key={q}>{q}</li>)}</ul>
              </li>
            ))}
          </ol>
        ) : (
          <>
            <h2 className="mb-1 text-xl font-normal">Read or watch</h2>
            <ul className="mb-4 list-disc pl-5 font-sans text-[13px] text-ink2">{works.map((w) => <li key={w.id}>{w.title} ({w.by}, {pillarOf(w.pillar).short})</li>)}</ul>
            <h2 className="mb-1 text-xl font-normal">To talk about</h2>
            <ol className="list-decimal pl-5 text-[15px] leading-snug print:text-[13px]">{(d.whole ?? []).map((q) => <li key={q} className="mb-1">{q}</li>)}</ol>
          </>
        )}
        <section className="book-keep mt-6 border border-line p-4 print:mt-4">
          <h2 className="mb-1 text-lg font-normal">Before you meet</h2>
          <p className="text-[15px] leading-snug print:text-[13px]">Each person writes their own answer to “{e.question}” before reading anyone else’s. Bring one passage that stayed with you, and one question you can’t answer yet.</p>
        </section>
        <footer className="mt-4 flex justify-between font-sans text-[11px] text-muted"><span>Best in Class · A civil medium</span><span>Free to copy for teaching and reading groups</span></footer>
      </article>
    </main>
  );
}

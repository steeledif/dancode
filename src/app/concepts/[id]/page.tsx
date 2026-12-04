import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Kicker, PillarGlyph, PageTitle } from "@/components/ui";
import { CLASSES, CONCEPTS, EDITORIALS, MEMBERS, PILLARS, SHARED, WORKS, done, type PillarId } from "@/lib/content";

type Props = { params: Promise<{ id: string }> };
export function generateStaticParams() { return CONCEPTS.map((c) => ({ id: c.id })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const c = CONCEPTS.find((x) => x.id === id);
  return c ? { title: c.name, description: c.line } : { title: "Not found" };
}

export default async function ConceptPage({ params }: Props) {
  const { id } = await params;
  const c = CONCEPTS.find((x) => x.id === id);
  if (!c) notFound();
  type Row = { kind: string; title: string; sub: string; href: string; pillar: PillarId };
  const rows: Row[] = [
    ...c.works.flatMap((id) => { const w = WORKS[id]; return w ? [{ kind: "Work", title: w.title, sub: w.by, href: `/work/${id}`, pillar: w.pillar }] : []; }),
    ...c.classes.flatMap((id) => { const x = CLASSES.find((y) => y.id === id); return x ? [{ kind: "Class", title: x.title, sub: x.by, href: `/class/${id}`, pillar: x.pillar }] : []; }),
    ...c.notes.flatMap((id) => { const n = SHARED.find((y) => y.id === id); return n ? [{ kind: `Shared note · ${done(n.format)}`, title: n.title, sub: MEMBERS.find((m) => m.id === n.by)?.name ?? "A member", href: `/commons?note=${id}`, pillar: n.pillar }] : []; }),
  ];
  const eds = c.editorials.map((id) => EDITORIALS.find((e) => e.id === id)).filter(Boolean);
  return (
    <main className="mx-auto max-w-[900px] px-4 pb-24 pt-12 sm:px-8">
      <Link href="/concepts" className="text-[13px] text-muted hover:text-ink">← All concept threads</Link>
      <div className="mt-4"><PageTitle kicker="Concept thread" title={c.name}>{c.line}</PageTitle></div>
      {PILLARS.filter((p) => rows.some((r) => r.pillar === p.id)).map((p) => (
        <section key={p.id} className="mb-8">
          <Kicker className="mb-2 flex items-center gap-2"><PillarGlyph id={p.id} /><span style={{ color: p.colour }}>{p.name}</span></Kicker>
          <ul>{rows.filter((r) => r.pillar === p.id).map((r) => (
            <li key={r.href}><Link href={r.href} className="group flex flex-col gap-0.5 border-b border-line py-3 hover:bg-hover">
              <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">{r.kind}</span>
              <span className="font-serif text-lg group-hover:underline group-hover:underline-offset-4">{r.title}</span>
              <span className="text-[13px] text-ink2">{r.sub}</span>
            </Link></li>
          ))}</ul>
        </section>
      ))}
      {eds.length > 0 && <section className="mb-8"><Kicker className="mb-2">In these issues</Kicker>{eds.map((e) => <Link key={e!.id} href={e!.status === "running" ? "/" : "/library"} className="block border-b border-line py-3 font-serif text-lg hover:underline">Issue {e!.issue}: {e!.title}</Link>)}</section>}
      {c.related.length > 0 && <p className="text-sm text-ink2">Related threads: {c.related.map((r, i) => { const x = CONCEPTS.find((y) => y.id === r); return x ? <span key={r}>{i ? ", " : ""}<Link href={`/concepts/${r}`} className="text-green underline underline-offset-4">{x.name}</Link></span> : null; })}</p>}
    </main>
  );
}

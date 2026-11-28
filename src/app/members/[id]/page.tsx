import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Kicker, PillarGlyph, btn } from "@/components/ui";
import { CLASSES, MEMBERS, SERIES, SHARED, dayMonth, pillarOf } from "@/lib/content";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return MEMBERS.map((m) => ({ id: m.id }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: MEMBERS.find((m) => m.id === id)?.name ?? "Not found" };
}

export default async function MemberPage({ params }: Props) {
  const { id } = await params;
  const m = MEMBERS.find((x) => x.id === id);
  if (!m) notFound();
  const notes = SHARED.filter((n) => n.by === id).sort((a, b) => b.date.localeCompare(a.date));
  const series = SERIES.filter((s) => s.fellow === id);
  const first = m.name.split(" ")[0];
  return (
    <main className="mx-auto max-w-[900px] px-4 pb-24 pt-12 sm:px-8">
      <Link href="/commons" className="text-[13px] text-muted hover:text-ink">← The Commons</Link>
      <div className="mb-10 mt-6 flex flex-wrap items-end justify-between gap-6">
        <div>
          <Kicker className="mb-2">{m.tier === "Classmate" ? "Member" : m.tier === "Host" ? "Fellow and Host" : "Fellow"}</Kicker>
          <h1 className="font-serif text-[clamp(34px,5vw,52px)] font-normal leading-tight">{m.name}</h1>
          <p className="mt-1 text-sm text-muted">{m.role}</p>
          <p className="mt-3 max-w-xl font-serif text-lg text-ink2">{m.bio}</p>
        </div>
        {m.letters ? (
          <div className="flex flex-col items-start gap-1.5">
            <button type="button" disabled className={`${btn.outline} opacity-60`}>Write to {first}</button>
            <span className="text-xs text-muted">Letters arrive in a later build.</span>
          </div>
        ) : <span className="text-[13px] text-muted">{first} isn’t taking letters at the moment.</span>}
      </div>
      <p className="mb-8 text-[13px] text-muted">No follower counts and no follow button. If someone’s work stays with you, cite it, or write them a letter.</p>

      {series.length > 0 && (
        <section className="mb-12">
          <Kicker className="mb-1 border-b border-ink pb-2.5">Classroom series</Kicker>
          {series.map((s) => (
            <div key={s.id} className="border-b border-line py-4">
              <div className="font-serif text-xl">{s.title}</div>
              <div className="mt-1 flex flex-wrap gap-x-4 text-[13px] text-muted">
                {CLASSES.filter((c) => c.seriesId === s.id).map((c) => c.comingSoon
                  ? <span key={c.id}>{c.title} · coming soon</span>
                  : <Link key={c.id} href={`/class/${c.id}`} className="text-green hover:text-ink">{c.title}</Link>)}
              </div>
            </div>
          ))}
        </section>
      )}

      <section>
        <Kicker className="mb-1 border-b border-ink pb-2.5">Shared notes</Kicker>
        {notes.length === 0 && <p className="py-4 font-serif italic text-muted">Nothing shared yet.</p>}
        {notes.map((n) => {
          const p = pillarOf(n.pillar);
          return (
            <Link key={n.id} href={`/commons?note=${n.id}`} className="block border-b border-line py-5 hover:bg-hover sm:px-2">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: p.colour }}><PillarGlyph id={n.pillar} />{n.format} · {p.short}</span>
              <span className="mt-1 block font-serif text-[22px] leading-tight">{n.title}</span>
              <span className="mt-1 block text-sm text-ink2">{n.stand}</span>
              <span className="mt-1 block text-xs text-muted">{dayMonth(n.date)}</span>
            </Link>
          );
        })}
      </section>
    </main>
  );
}

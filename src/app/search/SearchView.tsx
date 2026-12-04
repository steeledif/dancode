"use client";
// Search the whole site (owner, 4 Dec 2026): works, classes, shared notes, members, editorials and your own notes,
// grouped by pillar. Simple word matching on titles first, then on the rest; your own notes stay private (this browser).
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Kicker, PillarGlyph, PageTitle } from "@/components/ui";
import { useBench } from "@/lib/bench";
import { CONCEPTS, EDITORIALS, MEMBERS, PILLARS, SHARED, WORKS, done, pillarOf, type PillarId } from "@/lib/content";
import { pillarOfNote, useStudio } from "@/lib/studio";

type Hit = { kind: string; title: string; sub: string; href: string; pillar?: PillarId; score: number };
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

function score(q: string[], title: string, rest: string) {
  const t = norm(title), r = norm(rest);
  let n = 0;
  for (const w of q) { if (t.includes(w)) n += 3; else if (r.includes(w)) n += 1; else return 0; }
  return n + (t.startsWith(q[0]) ? 1 : 0);
}

export default function SearchView({ start }: { start: string }) {
  const b = useBench();
  const { notes } = useStudio();
  const [q, setQ] = useState(start);
  useEffect(() => { try { window.history.replaceState(null, "", q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : "/search"); } catch { /* fine */ } }, [q]);
  const words = norm(q).split(/\s+/).filter((w) => w.length > 1);

  const hits = useMemo(() => {
    if (!words.length) return [];
    const out: Hit[] = [];
    const add = (h: Omit<Hit, "score">, rest: string) => { const s = score(words, h.title, rest); if (s) out.push({ ...h, score: s }); };
    Object.values(WORKS).forEach((w) => add({ kind: "Work", title: w.title, sub: `${w.by} · ${w.video ? `${w.video.mins} min` : w.length}`, href: `/work/${w.id}`, pillar: w.pillar }, `${w.by} ${w.mechanism} ${w.tag ?? ""} ${w.body.join(" ")}`));
    b.allClasses.forEach((c) => add({ kind: c.comingSoon ? "Class · coming soon" : "Class", title: c.title, sub: `${c.by} · ${c.mins} min`, href: `/class/${c.id}`, pillar: c.pillar }, `${c.by} ${c.mechanism} ${c.tag ?? ""}`));
    SHARED.forEach((n) => { const m = MEMBERS.find((x) => x.id === n.by); add({ kind: `Shared note · ${done(n.format)}`, title: n.title, sub: m?.name ?? "A member", href: `/commons?note=${n.id}`, pillar: n.pillar }, `${n.body} ${m?.name ?? ""}`); });
    CONCEPTS.forEach((c) => add({ kind: "Concept thread", title: c.name, sub: c.line, href: `/concepts/${c.id}` }, c.line));
    MEMBERS.forEach((m) => add({ kind: "Member", title: m.name, sub: m.role, href: `/members/${m.id}` }, `${m.role} ${m.bio}`));
    EDITORIALS.forEach((e) => add({ kind: e.status === "running" ? "This issue" : "Past issue", title: e.title, sub: `Issue ${e.issue}`, href: e.status === "running" ? "/" : "/library" }, `${e.question ?? ""} ${e.intro ?? ""} ${e.chapters.map((c) => `${c.title} ${c.desc}`).join(" ")}`));
    notes.forEach((n) => add({ kind: `Your note · ${done(n.format)} · private`, title: n.title, sub: "In your Studio", href: `/studio?note=${encodeURIComponent(n.id)}`, pillar: pillarOfNote(n) ?? undefined }, n.body));
    return out.sort((a, b) => b.score - a.score);
  }, [words.join(" "), b.allClasses, notes]); // eslint-disable-line react-hooks/exhaustive-deps

  const groups = ([
    ...PILLARS.map((p) => [p.id, hits.filter((h) => h.pillar === p.id)] as [string, Hit[]]),
    ["other", hits.filter((h) => !h.pillar)] as [string, Hit[]],
  ]).filter(([, v]) => v.length);

  return (
    <main className="mx-auto max-w-[900px] px-4 pb-24 pt-12 sm:px-8">
      <PageTitle kicker="Search" title="Find anything">Works, classes, shared notes, members, issues, and your own notes (only you see those).</PageTitle>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="mb-8">
        <label htmlFor="site-q" className="sr-only">Search Best in Class</label>
        <input id="site-q" type="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="For example: stress, Seneca, walls, Mira…"
          className="min-h-12 w-full border border-ink bg-card px-4 font-serif text-xl" />
      </form>
      {words.length > 0 && <p className="mb-6 text-sm text-muted" aria-live="polite">{hits.length ? `${hits.length} found` : "Nothing found. Try fewer or different words."}</p>}
      {groups.map(([g, list]) => {
        const p = g === "other" ? null : pillarOf(g as PillarId);
        return (
          <section key={g} className="mb-8">
            <Kicker className="mb-2 flex items-center gap-2">{p ? <><PillarGlyph id={p.id} /><span style={{ color: p.colour }}>{p.name}</span></> : "People and issues"}</Kicker>
            <ul>
              {list.map((h) => (
                <li key={h.kind + h.href + h.title}>
                  <Link href={h.href} className="group flex min-h-11 flex-col gap-0.5 border-b border-line py-3 hover:bg-hover">
                    <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">{h.kind}</span>
                    <span className="font-serif text-lg leading-snug group-hover:underline group-hover:underline-offset-4">{h.title}</span>
                    <span className="text-[13px] text-ink2">{h.sub}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}

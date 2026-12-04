"use client";
// Book clubs (owner, 3–4 Dec 2026; docs/ARCHITECTURE.md §22a). Until accounts exist this is kept in this browser,
// with sample clubs and members, like Letters. The rules are the real ones: the Editorial Book Club is open to all;
// member clubs are started by Classmates and above, open or closed, at least 3 members and no maximum, with optional
// circles of 5–8 past about 20; each session's question is "write first, then see"; replies have a minimum length;
// no likes, counts or read ticks.
import { count } from "./counter";
import { useEffect, useState } from "react";
import { CLASSES, DISCUSSION, EDITORIALS, ISSUE_ANSWERS, MEMBERS, RUNNING, SERIES, WORKS, type PillarId } from "./content";

export const REPLY_MIN = 20;
export const ANSWER_MIN = 30;
export const MIN_MEMBERS = 3;
export const CIRCLE_SIZE = 6;
export const CIRCLES_FROM = 20;

export type Reading =
  | { kind: "issue"; id: string }
  | { kind: "series"; id: string }
  | { kind: "works"; ids: string[] };
export type Club = {
  id: string; name: string; about: string; host: string; editorial?: boolean;
  open: boolean; members: string[]; extra?: number; // extra = sample members beyond the named ones
  reading: Reading; pace: "week" | "fortnight" | "month"; start: string; circles: boolean;
};
export type Session = { n: number; title: string; question: string; works: { id: string; title: string; by: string; pillar: PillarId; href: string }[] };

const work = (id: string) => { const w = WORKS[id]; return w ? { id, title: w.title, by: w.by, pillar: w.pillar, href: `/work/${id}` } : null; };
const cls = (id: string) => { const c = CLASSES.find((x) => x.id === id); return c ? { id, title: c.title, by: c.by, pillar: c.pillar, href: `/class/${id}` } : null; };
const nonNull = <T,>(x: T | null): x is T => !!x;

/** What a club reads, as sessions, each with one question. */
export function sessionsOf(c: Club): Session[] {
  const r = c.reading;
  if (r.kind === "issue") {
    const e = EDITORIALS.find((x) => x.id === r.id);
    if (!e) return [];
    const d = DISCUSSION[e.id] ?? {};
    if (e.chapters.length) return e.chapters.map((ch) => ({ n: ch.n, title: ch.title, question: d.chapters?.[ch.n]?.[0] ?? e.question, works: ch.works.map(work).filter(nonNull) }));
    const ws = Object.values(WORKS).filter((w) => w.topicId === e.id);
    const out: Session[] = [];
    for (let i = 0; i < ws.length; i += 2) out.push({ n: out.length + 1, title: ws.slice(i, i + 2).map((w) => w.title.split(":")[0]).join(" and "), question: d.whole?.[out.length] ?? e.question, works: ws.slice(i, i + 2).map((w) => work(w.id)).filter(nonNull) });
    return out;
  }
  if (r.kind === "series") {
    const s = SERIES.find((x) => x.id === r.id);
    return CLASSES.filter((x) => x.seriesId === s?.id && !x.comingSoon).map((x, i) => ({ n: i + 1, title: x.title, question: x.prompt || "What will you take from this class?", works: [cls(x.id)].filter(nonNull) }));
  }
  return r.ids.map((id, i) => { const w = WORKS[id]; return { n: i + 1, title: w?.title ?? id, question: w?.prompt || "What stayed with you, and why?", works: [work(id)].filter(nonNull) }; });
}
export const readingName = (r: Reading) =>
  r.kind === "issue" ? (() => { const e = EDITORIALS.find((x) => x.id === r.id); return e ? `Issue ${e.issue}: ${e.title}` : "An issue"; })()
    : r.kind === "series" ? `The series “${SERIES.find((x) => x.id === r.id)?.title ?? "a series"}”` : `${r.ids.length} chosen works`;
export const PACE: Record<Club["pace"], string> = { week: "One session a week", fortnight: "One session a fortnight", month: "One session a month" };
export const memberCount = (c: Club) => c.members.length + (c.extra ?? 0);

/** Sample answers from the club's members, so "then see" has something to show in this preview. */
export function sampleAnswers(c: Club, n: number) {
  const pool = ISSUE_ANSWERS[RUNNING.id] ?? [];
  return c.members.filter((m) => m !== YOU_ID).slice(0, 3).map((m, i) => ({ by: m, text: pool[(n + i) % pool.length]?.text ?? "" })).filter((x) => x.text);
}

export const YOU_ID = "m-you";
export const memberName = (id: string) => (id === YOU_ID ? "You" : MEMBERS.find((m) => m.id === id)?.name ?? "A member");

const SAMPLES: Club[] = [
  { id: "editorial", name: `The Editorial Book Club: ${RUNNING.title}`, about: "Read this issue together, chapter by chapter, with the editor. Open to everyone, including Joiners.", host: "editor", editorial: true,
    open: true, members: ["m-mira", "m-tomas", "m-daniel", "m-hana", "m-ines"], extra: 112, reading: { kind: "issue", id: RUNNING.id }, pace: "fortnight", start: RUNNING.start, circles: true },
  { id: "night-shift", name: "Stoics on the Night Shift", about: "Nurses, carers and anyone up at odd hours, reading slowly and honestly.", host: "m-daniel",
    open: true, members: ["m-daniel", "m-mira", "m-tomas"], extra: 2, reading: { kind: "issue", id: RUNNING.id }, pace: "week", start: "2026-11-09", circles: false },
  { id: "walls", name: "Walls and Bodies", about: "An architect and a physiotherapist on what holds things up.", host: "m-hana",
    open: false, members: ["m-hana", "m-mira", "m-ines"], reading: { kind: "series", id: "s-walls" }, pace: "fortnight", start: "2026-11-16", circles: false },
  { id: "sunday", name: "Sunday Habit Readers", about: "A big, friendly Sunday group working back through the first issue.", host: "m-tomas",
    open: true, members: ["m-tomas", "m-ines", "m-hana"], extra: 23, reading: { kind: "issue", id: "habit" }, pace: "week", start: "2026-10-04", circles: true },
];

type Saved = {
  created: Club[];
  joined: string[];
  answers: Record<string, string>;             // "<club>:<session>" → your answer
  replies: Record<string, { by: string; text: string; date: string }[]>; // "<club>:<session>" → replies
  preview: boolean;
};
const KEY = "bic-clubs-v1";
const START: Saved = { created: [], joined: [], answers: {}, replies: {}, preview: false };

export function useClubs() {
  const [s, setS] = useState<Saved>(START);
  const [ready, setReady] = useState(false);
  useEffect(() => { try { const raw = localStorage.getItem(KEY); if (raw) setS({ ...START, ...JSON.parse(raw) }); } catch { /* fine */ } setReady(true); }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* fine */ } }, [s, ready]);
  const all = [...s.created, ...SAMPLES];
  const words = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);
  return {
    ...s, ready, clubs: all,
    club: (id: string) => all.find((c) => c.id === id),
    isMember: (c: Club) => c.editorial ? s.joined.includes(c.id) : c.members.includes(YOU_ID) || s.joined.includes(c.id),
    join: (id: string) => { count("club_join", { item: id === "editorial" ? "editorial" : "member club" }); setS((x) => ({ ...x, joined: [...new Set([...x.joined, id])] })); },
    leave: (id: string) => setS((x) => ({ ...x, joined: x.joined.filter((j) => j !== id), created: x.created.filter((c) => c.id !== id) })),
    setPreview: (v: boolean) => setS((x) => ({ ...x, preview: v })),
    create: (c: Omit<Club, "id" | "host" | "start">) => {
      const id = "c" + Date.now().toString(36);
      const club: Club = { ...c, id, host: YOU_ID, start: new Date().toISOString().slice(0, 10), members: [YOU_ID, ...c.members.filter((m) => m !== YOU_ID)] };
      const next = { ...s, created: [club, ...s.created] };
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* fine */ } // saved now, so the club's own page finds it straight away
      setS(next);
      return id;
    },
    invite: (id: string, m: string) => setS((x) => ({ ...x, created: x.created.map((c) => (c.id === id && !c.members.includes(m) ? { ...c, members: [...c.members, m] } : c)) })),
    setCircles: (id: string, on: boolean) => setS((x) => ({ ...x, created: x.created.map((c) => (c.id === id ? { ...c, circles: on } : c)) })),
    answer: (key: string, text: string): string | null => {
      if (words(text) < ANSWER_MIN) return `An answer needs at least ${ANSWER_MIN} words.`;
      setS((x) => ({ ...x, answers: { ...x.answers, [key]: text.trim() } })); return null;
    },
    reply: (key: string, text: string): string | null => {
      if (words(text) < REPLY_MIN) return `A reply needs at least ${REPLY_MIN} words.`;
      setS((x) => ({ ...x, replies: { ...x.replies, [key]: [...(x.replies[key] ?? []), { by: YOU_ID, text: text.trim(), date: new Date().toISOString().slice(0, 10) }] } })); return null;
    },
    words,
  };
}

"use client";
// The Curator's Bench and Fellows' series (docs/ARCHITECTURE.md §8, §9.11, §12).
// Until accounts exist (build step 2) this is kept in the browser where it's used, like My Studio.
// The shape is what the database will hold later.
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  CLASSES, CLASS_TOPICS, EDITORIALS, NEXT_EDITORIAL, PILLARS, SERIES, TODAY,
  type ClassItem, type ClassTopic, type Evidence, type PillarId,
} from "./content";
import type { Thumb } from "./thumbs";
import { UNIVERSITY_CHANNELS } from "./sources";
import { defaultFrame, type FrameId } from "./reading";

export type PlannedEditorial = { id: string; issue: number; title: string; line: string; start: string; weeks: number; chapters: number; live: number };
export type FellowClass = {
  id: string; title: string; pillar: PillarId; tag?: string; mins: number; video?: string;
  doorway: { kind: "section"; start: number; end: number } | { kind: "upload"; file?: string };
  mechanism: string; ev: Evidence; prompt: string; plannedDate: string;
  status: "draft" | "review" | "published" | "returned"; note?: string; published?: string;
  thumb?: Thumb;
};
export type FellowSeries = { id: string; title: string; topicId: string; complete: boolean; classes: FellowClass[] };

/** One lecture in the queue, with its Doorway pieces (start and end, in seconds) and the class details. */
export type QueueItem = {
  id: string; videoId: string; title: string; speakers: string[]; channel: string; mins: number;
  addedBy: "editor" | "curator"; added: string; ready: boolean;
  pieces: { start: number; end: number; label: string }[];
  pillar: PillarId; topicId: string; ev: Evidence; mechanism: string; prompt: string;
  thumb?: Thumb;
  /** Where the lecture lives: its source, licence and page, and a file we can play ourselves (Archive, Commons). */
  media?: { source: "youtube" | "archive" | "commons" | "sample"; licence?: string; page?: string; file?: string; problem?: string };
  /** How each piece leads into the next (index 0 = piece 1 into piece 2), and the default for new joins. */
  joins?: ("dip" | "black" | "title" | "cut" | "cross")[]; joinDefault?: "dip" | "black" | "title" | "cut" | "cross";
};

export type RevealSound = "A" | "B" | "C" | "D";
export const REVEAL_SOUNDS: { id: RevealSound; name: string; what: string }[] = [
  { id: "A", name: "Stone and bell", what: "A soft knock as each brick lands, a low swell as the arch rises, a clear bell on the name." },
  { id: "B", name: "Six notes", what: "One piano note per brick, one for each pillar, then a warm chord on the name." },
  { id: "C", name: "Singing bowl", what: "Silence while it builds, then one deep singing-bowl tone as the arch closes, ringing out slowly to silence while the logo holds." },
  { id: "D", name: "One bell", what: "A silent build, then a single soft bell on the name." },
];
/** Before Doorways: one quick silent version, whatever the sound (owner, 3 Dec 2026). */
export const revealFile = (s: RevealSound, short: boolean) => (short ? "/brand/reveal/reveal-short.mp4" : `/brand/reveal/reveal-${s}.mp4`);

export const YOU = { id: "m-you", name: "You (preview Fellow)" };

type Saved = {
  planned: PlannedEditorial[];
  edOverride: Record<string, { weeks?: number; chapters?: number; live?: number }>;
  tags: Record<PillarId, string[]>;
  tagAlias: Record<string, string | null>; // "pillar|old tag" → new name, or null = no tag
  margin: string[];
  imported: ClassItem[];
  topics: ClassTopic[];
  series: FellowSeries[];
  reviewDefault: number;
  reviewOverride: Record<string, number>;
  capDefault: number | null; // hours a month; null = no cap
  capOverride: Record<string, number | null>;
  hosts: { approved: string[]; declined: string[] };
  hidden: string[];
  kept: string[];
  approvals: 1 | 2;
  aiService: "gemini-free" | "off";
  previewFellow: boolean;
  /** Seeing the Bench as a curator would (owner, 30 Nov 2026): only the five curator jobs. */
  asCurator: boolean;
  curatorPillars: PillarId[];
  /** Works suggested by curators for future editorials; the editor accepts or sets aside. */
  /** Lectures found and waiting to become classes (owner, 2 Dec 2026). Curators can add; the editor publishes. */
  queue: QueueItem[];
  /** A thumbnail being made on its own, not for a queued lecture. */
  thumbDraft: Thumb | null;
  /** Channels counted as universities for “Universities only” (src/lib/sources.ts gives the starting list). */
  uniChannels: string[];
  /** The logo reveal before videos (owner, 3 Dec 2026): which sound, how loud, full before lectures and classes, short before Doorways. */
  reveal: { on: boolean; doorways: boolean; sound: RevealSound; volume: number };
  /** Saved searches: checked daily for new videos once the YouTube key is in. */
  follows: { id: string; person: string; topic: string; since: string }[];
  suggestions: { id: string; title: string; link: string; pillar: PillarId; ev: Evidence; why: string; by: string; date: string; status: "new" | "accepted" | "aside" }[];
  /** This issue's live class: when it is, how long, and when it shows large on Live classes. */
  edLive: { at: string | null; mins: number; grow: "day" | "live" | "days"; days: number };
  /** Frame labels the editor has changed (work or class id → frame). */ frames: Record<string, FrameId>;
};

const START: Saved = {
  planned: [
    { id: "sleep", issue: NEXT_EDITORIAL.issue, title: NEXT_EDITORIAL.title, line: NEXT_EDITORIAL.line, start: NEXT_EDITORIAL.start, weeks: NEXT_EDITORIAL.weeks, chapters: 4, live: 1 },
  ],
  edOverride: {},
  tags: Object.fromEntries(PILLARS.map((p) => [p.id, p.tags])) as Record<PillarId, string[]>,
  tagAlias: {},
  margin: ["fo-recovery", "fo-plague", "fo-stairs"],
  imported: [], topics: [], series: [],
  reviewDefault: 3, reviewOverride: {},
  capDefault: 10, capOverride: {},
  hosts: { approved: [], declined: [] },
  hidden: [], kept: [],
  approvals: 1, aiService: "gemini-free",
  previewFellow: false,
  asCurator: false, curatorPillars: ["body"], suggestions: [], queue: [], follows: [], thumbDraft: null, uniChannels: UNIVERSITY_CHANNELS, reveal: { on: true, doorways: true, sound: "C", volume: 0.8 },
  edLive: { at: null, mins: 90, grow: "day", days: 2 }, frames: {},
};
const KEY = "bic-bench-v1";

/** Pillars a series covers, from its classes. */
export const pillarsOf = (s: FellowSeries) => [...new Set(s.classes.map((c) => c.pillar))];
export const doorwayOk = (c: FellowClass) =>
  c.doorway.kind === "upload" ? !!c.doorway.file : c.doorway.end - c.doorway.start >= 120 && c.doorway.end - c.doorway.start <= 240 && c.doorway.end <= c.mins * 60;
export function completeChecks(s: FellowSeries) {
  const n = pillarsOf(s).length;
  return [
    { label: `At least 2 pillars (${n} so far)`, ok: n >= 2 },
    { label: "Every class has its video", ok: s.classes.length > 0 && s.classes.every((c) => !!c.video) },
    { label: "Every class has a Doorway of 2–4 minutes", ok: s.classes.length > 0 && s.classes.every(doorwayOk) },
    { label: "Every class has a mechanism, evidence level and prompt", ok: s.classes.length > 0 && s.classes.every((c) => c.mechanism.trim() && c.prompt.trim()) },
  ];
}

type Ctx = Saved & {
  ready: boolean;
  set: (f: (s: Saved) => Partial<Saved>) => void;
  reset: () => void;
  /** Weeks, chapters and live classes of an editorial, with the Bench's changes. */
  edSettings: (id: string) => { weeks: number; chapters: number; live: number };
  nextPlanned: PlannedEditorial | undefined;
  /** A tag as it shows now (after renames); null = retired with no replacement. */
  tagShown: (pillar: PillarId, tag?: string) => string | undefined;
  /** The frame label a work or class shows (the editor's choice, else its starting label). */ frameFor: (id: string) => FrameId;
  reviewCountOf: (member: string) => number;
  capOf: (member: string) => number | null;
  hoursUsed: number;
  /** Every class to show in Classes: the sample ones, imported ones, and Fellows' published and coming-soon ones. */
  allClasses: ClassItem[];
  allTopics: ClassTopic[];
  allSeries: { id: string; title: string; fellow: string; topics: string[]; pillars: PillarId[] }[];
  hostCandidate: boolean;
  isHost: boolean;
};
const BenchContext = createContext<Ctx | null>(null);

export function BenchProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Saved>(START);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setSaved({ ...START, ...JSON.parse(raw) });
    } catch { /* keep the start */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* carry on in memory */ }
  }, [saved, ready]);

  const value = useMemo<Ctx>(() => {
    const s = saved;
    const edSettings = (id: string) => {
      const e = EDITORIALS.find((x) => x.id === id);
      const p = s.planned.find((x) => x.id === id);
      const o = s.edOverride[id] ?? {};
      return { weeks: o.weeks ?? e?.weeks ?? p?.weeks ?? 8, chapters: o.chapters ?? e?.chapters.length ?? p?.chapters ?? 4, live: o.live ?? p?.live ?? 1 };
    };
    const today = TODAY.toISOString().slice(0, 10);
    const nextPlanned = [...s.planned].filter((p) => p.start > today).sort((a, b) => a.start.localeCompare(b.start))[0];
    const tagShown = (pillar: PillarId, tag?: string) => {
      let t: string | null | undefined = tag;
      for (let i = 0; i < 10 && t; i++) {
        const k: string = `${pillar}|${t}`;
        if (!(k in s.tagAlias)) break;
        t = s.tagAlias[k];
      }
      return t ?? undefined;
    };
    const fellowTopics = s.topics;
    const fellowClasses: ClassItem[] = s.series.flatMap((se) => se.classes
      .filter((c) => se.complete || c.status === "published")
      .map((c) => ({
        id: c.id, topicId: se.topicId, seriesId: se.id, pillar: c.pillar, tag: c.tag, title: c.title, by: YOU.name, role: "Fellow",
        mins: c.mins, ev: c.ev, mechanism: c.mechanism, body: [], prompt: c.prompt,
        date: c.published ?? c.plannedDate, comingSoon: c.status !== "published",
        transcript: [], transcriptKind: "full" as const,
        doorway: c.doorway.kind === "section" ? [c.doorway.start, c.doorway.end] as [number, number] : [0, 180] as [number, number],
      })));
    const completeCount = s.series.filter((x) => x.complete).length;
    const hoursUsed = s.series.flatMap((x) => x.classes).filter((c) => c.video).reduce((n, c) => n + c.mins, 0) / 60;
    return {
      ...s, ready, edSettings, nextPlanned, tagShown, hoursUsed, frameFor: (id: string) => s.frames?.[id] ?? defaultFrame(id),
      set: (f) => setSaved((x) => ({ ...x, ...f(x) })),
      reset: () => setSaved(START),
      reviewCountOf: (m) => s.reviewOverride[m] ?? s.reviewDefault,
      capOf: (m) => (m in s.capOverride ? s.capOverride[m] : s.capDefault),
      allClasses: [...CLASSES, ...s.imported, ...fellowClasses],
      allTopics: [...CLASS_TOPICS, ...fellowTopics],
      allSeries: [...SERIES, ...s.series.map((x) => ({ id: x.id, title: x.title, fellow: YOU.id, topics: [x.topicId], pillars: pillarsOf(x) }))],
      hostCandidate: completeCount >= 2 && !s.hosts.approved.includes(YOU.id) && !s.hosts.declined.includes(YOU.id),
      isHost: s.hosts.approved.includes(YOU.id),
    };
  }, [saved, ready]);

  return <BenchContext.Provider value={value}>{children}</BenchContext.Provider>;
}

export function useBench() {
  const c = useContext(BenchContext);
  if (!c) throw new Error("useBench outside BenchProvider");
  return c;
}

export const newId = (p: string) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

/** When this issue's live class starts (default: today at 7pm, so the preview shows it). */
export function edLiveStart(at: string | null) {
  if (at) return new Date(at);
  const d = new Date(); d.setHours(19, 0, 0, 0); return d;
}
/** Whether a class is on now, later, or over. */
export function liveState(start: Date, mins: number, now = new Date()): "upcoming" | "live" | "over" {
  const end = start.getTime() + mins * 60000;
  return now.getTime() < start.getTime() ? "upcoming" : now.getTime() <= end ? "live" : "over";
}
/** Whether this issue's live class shows large, by the Bench setting. */
export function edLiveLarge(e: { at: string | null; mins: number; grow: "day" | "live" | "days"; days: number }, now = new Date()) {
  const start = edLiveStart(e.at), st = liveState(start, e.mins, now);
  if (st === "live") return true;
  if (st === "over" || e.grow === "live") return false;
  if (e.grow === "day") return start.toDateString() === now.toDateString();
  return start.getTime() - now.getTime() <= e.days * 864e5;
}
/** A calendar file (.ics) the visitor can save. */
export function calendarFile(title: string, start: Date, mins: number, where = "Best in Class · The Classroom") {
  const f = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const end = new Date(start.getTime() + mins * 60000);
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Best in Class//EN", "BEGIN:VEVENT", `UID:${f(start)}-${title.replace(/\W+/g, "")}@bestinclass`, `DTSTAMP:${f(new Date())}`,
    `DTSTART:${f(start)}`, `DTEND:${f(end)}`, `SUMMARY:${title}`, `LOCATION:${where}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const a = document.createElement("a"); a.href = url; a.download = `${title.replace(/[^\w ]+/g, "").trim() || "class"}.ics`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

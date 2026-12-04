"use client";
// The member's Studio for the first build: kept in this browser only (localStorage).
// Phase 2 replaces this with accounts and a database; the shape stays the same.
// Also holds the pop-up's state: open or shut, what page you're on ("here"), and the unfinished note.
import { count } from "./counter";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CLASSMATE, CLASSES, SEED_NOTES, SHARED, WORKS, sourceOf, type Format, type Note, type PillarId } from "./content";

export type Citation = { id: string; passage: string; note: string; source: string; author: string; href: string; date: string };
export type Report = { reason: string; date: string };
/** What the page you're on is about, so a new note can be linked to it. */
export type Here = { id: string; title: string; pillar?: PillarId; docked?: boolean } | null;
/** A note being written: kept until it's kept or cleared, even when the pop-up closes or you change page. */
export type Draft = { mode: Format; text: string; poem: string; caption: string; sketch: string | null; linkId?: string | null };
export const EMPTY_DRAFT: Draft = { mode: "Write", text: "", poem: "", caption: "", sketch: null, linkId: undefined };

type Saved = { notes: Note[]; citations: Citation[]; flagged: string[]; reports: Record<string, Report>; draft: Draft };
const KEY = "bic-studio-v1";
const START: Saved = { notes: SEED_NOTES, citations: [], flagged: [], reports: {}, draft: EMPTY_DRAFT };

/** The pillar a note belongs to, from the work, class or shared note it responds to. */
export function pillarOfNote(n: Note): PillarId | undefined {
  return WORKS[n.workId]?.pillar ?? CLASSES.find((c) => c.id === n.workId)?.pillar ?? SHARED.find((s) => s.id === n.workId)?.pillar;
}
/** The topic a note belongs to, for "chapters by topic": the work's or class's tag, else its pillar's name. */
export function topicOfNote(n: Note, pillarName: (p: PillarId) => string): string | undefined {
  const tag = WORKS[n.workId]?.tag ?? CLASSES.find((c) => c.id === n.workId)?.tag;
  if (tag) return tag;
  const p = pillarOfNote(n);
  return p ? pillarName(p) : undefined;
}

export function progressOf(notes: Note[]) {
  const pillars = new Set(notes.map(pillarOfNote).filter(Boolean)).size;
  const formats = new Set(notes.map((n) => n.format)).size;
  const checks = [
    { label: `${Math.min(notes.length, CLASSMATE.notes)} of ${CLASSMATE.notes} notes`, ok: notes.length >= CLASSMATE.notes },
    { label: `${Math.min(pillars, CLASSMATE.pillars)} of ${CLASSMATE.pillars} pillars`, ok: pillars >= CLASSMATE.pillars },
    { label: `${Math.min(formats, CLASSMATE.formats)} of ${CLASSMATE.formats} formats`, ok: formats >= CLASSMATE.formats },
  ];
  return { checks, classmate: checks.every((c) => c.ok) };
}

type Ctx = Saved & {
  ready: boolean;
  addNote: (n: Omit<Note, "id" | "date">) => Note;
  updateNote: (id: string, patch: Partial<Note>) => void;
  removeNote: (id: string) => void;
  toggleShare: (id: string) => void;
  addCitation: (c: Omit<Citation, "id" | "date">) => void;
  report: (id: string, reason: string) => void;
  setDraft: (patch: Partial<Draft>) => void;
  clearDraft: () => void;
  /** Delete everything in this Studio (notes, citations, reports, draft). */
  wipe: () => void;
  toast: string;
  say: (m: string) => void;
  classmate: boolean;
  checks: { label: string; ok: boolean }[];
  // The pop-up
  open: boolean;
  setOpen: (o: boolean) => void;
  /** Open My Studio: focuses the panel beside a work, or opens the pop-up anywhere else. */
  openStudio: () => void;
  here: Here;
  setHere: (h: Here) => void;
  focusTick: number;
};
const StudioContext = createContext<Ctx | null>(null);

const today = () => new Date().toISOString().slice(0, 10);

export function StudioProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Saved>(START);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState("");
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState<Here>(null);
  const [focusTick, setFocusTick] = useState(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setSaved({ ...START, ...JSON.parse(raw) });
    } catch { /* storage unavailable: keep the sample start */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* full or blocked: carry on in memory */ }
  }, [saved, ready]);

  const timer = useRef<number | undefined>(undefined);
  const say = useCallback((m: string) => {
    setToast(m);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(""), 4200);
  }, []);

  const value = useMemo<Ctx>(() => {
    const { checks, classmate } = progressOf(saved.notes);
    return {
      ...saved, ready, toast, say, checks, classmate, open, setOpen, here, setHere, focusTick,
      wipe: () => setSaved({ notes: [], citations: [], flagged: [], reports: {}, draft: EMPTY_DRAFT }),
      openStudio: () => (here?.docked ? setFocusTick((t) => t + 1) : setOpen(true)),
      addNote: (n) => {
        const note: Note = { ...n, id: "n" + Date.now(), date: today() };
        setSaved((s) => ({ ...s, notes: [note, ...s.notes] }));
        count("note", { pillar: sourceOf(note.workId)?.pillar, kind: note.format });
        return note;
      },
      updateNote: (id, patch) => setSaved((s) => ({ ...s, notes: s.notes.map((n) => (n.id === id ? { ...n, ...patch } : n)) })),
      removeNote: (id) => setSaved((s) => ({ ...s, notes: s.notes.filter((n) => n.id !== id) })),
      toggleShare: (id) => setSaved((s) => ({ ...s, notes: s.notes.map((n) => (n.id === id ? { ...n, shared: !n.shared } : n)) })),
      addCitation: (c) => { count("cite"); setSaved((s) => ({ ...s, citations: [{ ...c, id: "c" + Date.now(), date: today() }, ...s.citations] })); },
      report: (id, reason) => setSaved((s) => ({
        ...s, flagged: s.flagged.includes(id) ? s.flagged : [...s.flagged, id], reports: { ...s.reports, [id]: { reason, date: today() } },
      })),
      setDraft: (patch) => setSaved((s) => ({ ...s, draft: { ...s.draft, ...patch } })),
      clearDraft: () => setSaved((s) => ({ ...s, draft: { ...EMPTY_DRAFT, mode: s.draft.mode } })),
    };
  }, [saved, ready, toast, say, open, here, focusTick]);

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}

export function useStudio() {
  const c = useContext(StudioContext);
  if (!c) throw new Error("useStudio outside StudioProvider");
  return c;
}

/** Tell My Studio what this page is about (so a new note links to it). Cleared when you leave the page. */
export function useHere(h: Here) {
  const { setHere } = useStudio();
  const key = h ? `${h.id}|${h.docked ? 1 : 0}` : "";
  useEffect(() => {
    setHere(h);
    return () => setHere(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

export const FORMAT_WORD: Record<Format, string> = { Write: "Writing", Poem: "Poem", Sketch: "Sketch", "Voice Note": "Voice note" };

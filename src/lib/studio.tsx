"use client";
// The member's Studio for the first build: kept in this browser only (localStorage).
// Phase 2 replaces this with accounts and a database; the shape stays the same.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CLASSMATE, CLASSES, SEED_NOTES, WORKS, type Format, type Note, type PillarId } from "./content";

export type Citation = { id: string; passage: string; note: string; source: string; author: string; href: string; date: string };

type Saved = { notes: Note[]; citations: Citation[]; flagged: string[] };
const KEY = "bic-studio-v1";
const START: Saved = { notes: SEED_NOTES, citations: [], flagged: [] };

/** The pillar a note belongs to, from the work or class it responds to. */
export function pillarOfNote(n: Note): PillarId | undefined {
  return WORKS[n.workId]?.pillar ?? CLASSES.find((c) => c.id === n.workId)?.pillar;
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
  removeNote: (id: string) => void;
  toggleShare: (id: string) => void;
  addCitation: (c: Omit<Citation, "id" | "date">) => void;
  flag: (id: string) => void;
  toast: string;
  say: (m: string) => void;
  classmate: boolean;
  checks: { label: string; ok: boolean }[];
};
const StudioContext = createContext<Ctx | null>(null);

const today = () => new Date().toISOString().slice(0, 10);

export function StudioProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Saved>(START);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState("");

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
      ...saved, ready, toast, say, checks, classmate,
      addNote: (n) => {
        const note: Note = { ...n, id: "n" + Date.now(), date: today() };
        setSaved((s) => ({ ...s, notes: [note, ...s.notes] }));
        return note;
      },
      removeNote: (id) => setSaved((s) => ({ ...s, notes: s.notes.filter((n) => n.id !== id) })),
      toggleShare: (id) => setSaved((s) => ({ ...s, notes: s.notes.map((n) => (n.id === id ? { ...n, shared: !n.shared } : n)) })),
      addCitation: (c) => setSaved((s) => ({ ...s, citations: [{ ...c, id: "c" + Date.now(), date: today() }, ...s.citations] })),
      flag: (id) => setSaved((s) => ({ ...s, flagged: s.flagged.includes(id) ? s.flagged : [...s.flagged, id] })),
    };
  }, [saved, ready, toast, say]);

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}

export function useStudio() {
  const c = useContext(StudioContext);
  if (!c) throw new Error("useStudio outside StudioProvider");
  return c;
}

export const FORMAT_WORD: Record<Format, string> = { Write: "Writing", Poem: "Poem", Sketch: "Sketch", "Voice Note": "Voice note" };

"use client";
// Video players that can sit anywhere: a self-contained player, the ▶ preview pop-up, and film spots.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useBench } from "@/lib/bench";
import { WORKS, pillarOf, type PillarId } from "@/lib/content";
import { useStudio } from "@/lib/studio";
import Player, { clock, type Mode } from "./Player";
import { EvidenceMark, PillarLabel, btn } from "./ui";

/** Everything a player or preview needs about a work or class. */
export type Media = {
  id: string; title: string; by: string; pillar: PillarId; tag?: string; href: string; ev: 1 | 2 | 3 | 4 | 5;
  mechanism: string; prompt: string; mins?: number; doorway: [number, number]; reading?: string; opening?: string;
  credit?: { channel: string; platform: string }; isClass: boolean;
};

export function useMedia(id?: string): Media | undefined {
  const bench = useBench();
  if (!id) return undefined;
  const w = WORKS[id];
  if (w) return {
    id, title: w.title, by: w.by, pillar: w.pillar, tag: w.tag, href: `/work/${id}`, ev: w.ev, mechanism: w.mechanism, prompt: w.prompt,
    mins: w.video?.mins, doorway: w.video?.doorway ?? [0, 180], reading: !w.video ? w.length : undefined,
    opening: w.frontier ? w.frontier.what : w.body[0], isClass: false,
  };
  const c = bench.allClasses.find((x) => x.id === id && !x.comingSoon);
  if (c) return {
    id, title: c.title, by: c.by, pillar: c.pillar, tag: c.tag, href: `/class/${id}`, ev: c.ev, mechanism: c.mechanism, prompt: c.prompt,
    mins: c.mins, doorway: c.doorway ?? [0, 180], credit: c.credit, isClass: true,
  };
  return undefined;
}

/** A player that keeps its own time. `clip` plays only [from, to]. */
export function VideoPlayer({ m, clip, compact, tiny }: { m: Media; clip?: [number, number]; compact?: boolean; tiny?: boolean }) {
  const { setDraft, setOpen, draft } = useStudio();
  const doorway = clip ?? m.doorway;
  const [mode, setMode] = useState<Mode>("intro");
  const [t, setT] = useState(doorway[0]);
  const [playing, setPlaying] = useState(false);
  const mins = m.mins ?? 3;
  useEffect(() => {
    if (!playing) return;
    const speed = Number(new URLSearchParams(window.location.search).get("speed")) || 1;
    const end = clip ? clip[1] : mode === "intro" ? doorway[1] : mins * 60;
    const iv = window.setInterval(() => setT((x) => { const n = x + 0.25 * speed; if (n >= end) { setPlaying(false); return end; } return n; }), 250);
    return () => window.clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, mode, mins, doorway[0], doorway[1], clip?.[1]]);
  const write = (stamp?: boolean) => {
    setDraft({ linkId: m.id, mode: "Write", text: stamp ? (draft.text ? draft.text + "\n" : "") + `[${clock(t)}] ` : draft.text });
    setOpen(true);
  };
  return (
    <Player title={m.title} mins={mins} doorway={doorway} mode={mode} setMode={setMode} t={t} setT={setT} playing={playing} setPlaying={setPlaying}
      credit={m.credit} prompt={m.prompt} onWrite={() => write()} onMark={() => write(true)} fullLabel={m.isClass && !m.credit ? "Full Class" : "Full Lecture"}
      clip={!!clip} compact={compact} tiny={tiny} track={{ item: m.id, pillar: m.pillar, kind: m.isClass ? "class" : "work" }} />
  );
}

/** The ▶ preview button: opens the Doorway (or the opening of a reading) in a pop-up. */
export function PreviewButton({ id, label, className = "" }: { id: string; label?: string; className?: string }) {
  const m = useMedia(id);
  const [open, setOpen] = useState(false);
  if (!m) return null;
  const word = m.mins ? "Preview" : "Preview the reading";
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={`${word}: ${m.title}`} title={`${word}: ${m.title}`}
        className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border border-chip bg-card px-3 text-xs font-medium text-ink hover:border-ink ${className}`}>
        <span aria-hidden="true" className="text-[10px]">{m.mins ? "▶" : "¶"}</span>{label ?? (m.mins ? "Preview" : "Read a little")}
      </button>
      {open && <PreviewModal m={m} onClose={() => setOpen(false)} />}
    </>
  );
}

export function PreviewModal({ m, onClose }: { m: Media; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const { setDraft, setOpen } = useStudio();
  useEffect(() => {
    box.current?.querySelector<HTMLElement>("button")?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);
  const p = pillarOf(m.pillar);
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-0 sm:items-center sm:p-6" onClick={onClose}>
      <div ref={box} role="dialog" aria-modal="true" aria-label={`Preview: ${m.title}`} onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto border-t-4 bg-sheet p-5 shadow-2xl sm:p-7" style={{ borderTopColor: p.colour }}>
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <PillarLabel id={m.pillar} tag={m.tag} long />
            <h2 className="mt-1.5 font-serif text-[clamp(24px,3vw,32px)] font-normal leading-tight">{m.title}</h2>
            <div className="text-[13px] text-muted">{m.by}{m.credit ? ` · from ${m.credit.channel} on ${m.credit.platform}` : ""}</div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close preview" className="flex h-11 w-11 shrink-0 items-center justify-center text-2xl text-muted hover:text-ink">✕</button>
        </div>
        <div className="mb-4"><EvidenceMark ev={m.ev} explain /></div>
        {m.mins ? <VideoPlayer m={m} /> : (
          <div className="border-l-[3px] bg-card px-5 py-4" style={{ borderColor: p.colour }}>
            <div className="kicker mb-1.5">{m.reading ? `A reading · ${m.reading}` : "A reading"} · the opening</div>
            <p className="font-serif text-[17px] leading-relaxed" data-cite="" data-cite-source={m.title} data-cite-author={m.by} data-cite-href={m.href}>{m.opening}</p>
          </div>
        )}
        {m.mechanism && <p className="mt-4 font-serif text-[16px] leading-relaxed text-ink2"><span className="kicker mr-2 !text-green">Mechanism</span>{m.mechanism}</p>}
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href={m.href} className={btn.primary} onClick={onClose}>Open the full page</Link>
          <button type="button" className={btn.outline} onClick={() => { setDraft({ linkId: m.id }); onClose(); setOpen(true); }}>Write about it</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** A spot for a film that hasn't been made yet. */
export function FilmSpot({ title, note, className = "" }: { title: string; note: string; className?: string }) {
  return (
    <figure className={`stripes relative flex aspect-video items-center justify-center overflow-hidden ${className}`}>
      <span className="flex h-16 w-16 items-center justify-center rounded-full border-[1.5px] border-paper/40 pl-1 text-xl text-paper/40" aria-hidden="true">▶</span>
      <figcaption className="absolute bottom-3 left-4 right-4 font-mono text-[11px] text-[#8e8c84]">{title} — {note}</figcaption>
    </figure>
  );
}

/** Vibe: the video (or a reading's opening) sitting in place, with ⤢ Pop out to the same pop-up. */
export function InlineMedia({ id, tile = false }: { id: string; tile?: boolean }) {
  const m = useMedia(id);
  const [open, setOpen] = useState(false);
  if (!m) return null;
  const pop = (
    <button type="button" onClick={() => setOpen(true)} aria-label={`Pop out: ${m.title}`} title="Pop out"
      className="inline-flex min-h-8 items-center gap-1 rounded-full border border-chip bg-card px-2.5 text-[11px] font-medium hover:border-ink">⤢ Pop out</button>
  );
  return (
    <div className="flex flex-col gap-2">
      {tile ? (
        // Every tile the same height, video or reading, so rows line up.
        <div className="h-44 overflow-hidden">
          {m.mins ? <VideoPlayer m={m} tiny /> : (
            <div className="flex h-full flex-col border border-line bg-card px-3.5 py-3">
              <div className="kicker mb-1 truncate">{m.reading ? `A reading · ${m.reading}` : "A reading"}</div>
              <p className="line-clamp-6 font-serif text-[14px] leading-snug text-ink2">{m.opening}</p>
            </div>
          )}
        </div>
      ) : m.mins ? <VideoPlayer m={m} compact /> : (
        <div className="border border-line bg-card px-4 py-3">
          <div className="kicker mb-1">{m.reading ? `A reading · ${m.reading}` : "A reading"}</div>
          <p className="line-clamp-4 font-serif text-[15px] leading-relaxed text-ink2">{m.opening}</p>
        </div>
      )}
      <div className="flex justify-end">{pop}</div>
      {open && <PreviewModal m={m} onClose={() => setOpen(false)} />}
    </div>
  );
}

/** Quiet shows the Preview button; Vibe shows the video in place. */
export function MediaSpot({ id, className = "" }: { id: string; className?: string }) {
  return (
    <>
      <div className={`quiet-only ${className}`}><PreviewButton id={id} /></div>
      <div className={`vib-only ${className}`}><InlineMedia id={id} /></div>
    </>
  );
}

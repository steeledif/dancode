"use client";
// Reading one shared note, in its pillar's tint. Used by The Commons and by members' pages.
// The flag sits alone in the corner, says what it does on hover, and asks before reporting.
import ReadAloud from "./ReadAloud";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MEMBERS, fullDate, pillarOf, sourceOf, type SharedNote, done } from "@/lib/content";
import { useHere, useStudio } from "@/lib/studio";
import { PillarGlyph, btn, tint } from "./ui";

export type ReaderNote = SharedNote & { self?: boolean; img?: string };
const REASONS = ["Unkind or hurtful", "Inaccurate or misleading", "Not suitable for Best in Class", "Something else"];

function ReportFlag({ id, title }: { id: string; title: string }) {
  const { flagged, report, say } = useStudio();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const box = useRef<HTMLDivElement>(null);
  const done = flagged.includes(id);
  useEffect(() => {
    if (!open) return;
    box.current?.querySelector<HTMLElement>("input")?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);
  return (
    <>
      <button type="button" onClick={() => !done && setOpen(true)} disabled={done}
        title={done ? "You’ve reported this note to the editor" : "Report this note to the editor"}
        aria-label={done ? "Reported to the editor" : "Report this note to the editor"}
        className="flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-card hover:text-sienna disabled:cursor-default disabled:text-sienna">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill={done ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.4"><path d="M3.5 14.5V2" /><path d="M3.5 2.5h8.5l-2 3 2 3H3.5" /></svg>
      </button>
      {open && createPortal(
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-4 sm:items-center" onClick={() => setOpen(false)}>
          <div ref={box} role="dialog" aria-modal="true" aria-labelledby="report-title" onClick={(e) => e.stopPropagation()} className="w-full max-w-md border border-line bg-sheet p-6 shadow-xl">
            <h2 id="report-title" className="font-serif text-2xl font-normal">Report this note to the editor?</h2>
            <p className="mb-4 mt-1 text-[13px] text-muted">“{title}”. The editor will take a look. The author isn’t told who reported it.</p>
            <fieldset className="mb-5 flex flex-col gap-2 text-sm">
              <legend className="mb-1 text-xs font-medium text-ink2">Why? (optional)</legend>
              {REASONS.map((r) => (
                <label key={r} className="flex items-center gap-2"><input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} />{r}</label>
              ))}
            </fieldset>
            <div className="flex justify-end gap-3">
              <button type="button" className={btn.outline} onClick={() => setOpen(false)}>Cancel</button>
              <button type="button" className={btn.primary} onClick={() => { report(id, reason); setOpen(false); say("Reported. The editor will take a look."); }}>Send report</button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

export default function NoteReader({ n, prev, next, onGo, showVisit = true }: {
  n: ReaderNote; prev?: ReaderNote; next?: ReaderNote; onGo?: (id: string) => void; showVisit?: boolean;
}) {
  const p = pillarOf(n.pillar);
  const m = MEMBERS.find((x) => x.id === n.by);
  const name = n.self ? "You" : m?.name ?? "";
  const src = sourceOf(n.workId);
  useHere(n.self ? null : { id: n.id, title: n.title, pillar: n.pillar });
  return (
    <article className="tint-bg flex min-w-0 flex-col gap-4 border border-line border-t-4 p-6 sm:p-10 lg:sticky lg:top-24" style={{ ...tint(p), borderTopColor: p.colour }}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-1.5 pt-2 text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: p.colour }}><PillarGlyph id={n.pillar} />{done(n.format)} · {p.name}</div>
        {!n.self && <ReportFlag id={n.id} title={n.title} />}
      </div>
      <h2 className="font-serif text-[clamp(28px,3vw,38px)] font-normal leading-[1.1]">{n.title}</h2>
      {n.stand && <p className="font-serif text-lg italic text-ink2">{n.stand}</p>}
      <div className="text-[13px] text-muted">
        {m ? <Link href={`/members/${m.id}?note=${n.id}`} className="text-ink2 underline-offset-4 hover:underline">{name}</Link> : name}
        {m && <> · {m.role}</>}
        {src && <> · after <Link href={src.href} className="text-ink2 underline-offset-4 hover:underline">“{src.title}”</Link></>} · {fullDate(n.date)}
      </div>
      {n.format === "Sketch" && (
        <div className="border border-line bg-card px-5 pb-3 pt-5">
          {n.img ? (/* eslint-disable-next-line @next/next/no-img-element */ <img src={n.img} alt={n.title} className="mx-auto max-h-80 object-contain" />)
            : <div className="grid gap-3 sm:grid-cols-2">{(n.plates ?? ["Plate"]).map((pl) => <div key={pl} className="plate flex aspect-[4/3] items-end p-2 font-mono text-[10px] text-muted">{pl}</div>)}</div>}
        </div>
      )}
      {n.format === "Voice Note" && (
        <>
          <div className="flex items-center gap-3 border border-line bg-card px-3.5 py-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-ink pl-0.5 text-[11px]" aria-hidden="true">▶</span>
            <span className="h-0.5 flex-1 bg-line" /><span className="text-xs text-muted">{n.dur ?? ""}</span>
          </div>
          <div className="kicker">Transcribed</div>
        </>
      )}
      {n.format !== "Sketch" && <ReadAloud text={`${n.title}. ${n.body}`} className="self-start" />}
      <div data-cite="" data-cite-source={n.title} data-cite-author={name} data-cite-href={`/commons?note=${n.id}`} data-cite-self={n.self ? "true" : undefined}
        className={`pretty whitespace-pre-line font-serif text-[18px] leading-[1.7] text-poem ${n.format === "Poem" ? "text-center" : ""}`}>
        {n.body}
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4 text-[13px]">
        <span className="max-w-xs text-muted">Highlight any passage to cite it.{n.self ? " This is your own note." : ` ${name} is told privately, never publicly.`}</span>
        <span className="flex flex-wrap items-center gap-3">
          {showVisit && m && <Link href={`/members/${m.id}?note=${n.id}`} className="text-green hover:text-ink">More from {m.name.split(" ")[0]} →</Link>}
          {onGo && (
            <>
              <button type="button" disabled={!prev} onClick={() => prev && onGo(prev.id)} className="min-h-9 border border-line bg-card px-3 disabled:opacity-40">‹ Previous</button>
              <button type="button" disabled={!next} onClick={() => next && onGo(next.id)} className="min-h-9 border border-line bg-card px-3 disabled:opacity-40">Next ›</button>
            </>
          )}
        </span>
      </div>
    </article>
  );
}

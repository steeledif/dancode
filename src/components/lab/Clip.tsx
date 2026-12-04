// Shared pieces for the Frame Lab (dark "lab" screens) and the Sorting Room (light screens), from the owner's
// Claude Design canvas "The Frame Lab and the Sorting Room" (4 Dec 2026).
import type { ReactNode } from "react";
import type { Clip } from "@/lib/lab";

export const LIME = "#D9F26B";
/** Dark lab colours (fixed: the lab is always dark). */
export const L = { bg: "bg-[#141512]", text: "text-[#F8F7F4]", soft: "text-[#CFCDC6]", faint: "text-[#A9A79F]", line: "border-[#6E6D68]", track: "bg-[#2C2D28]" };

/** A big primary button on the dark lab screens. */
export const limeBtn = "flex min-h-[52px] w-full items-center justify-center rounded-[2px] bg-[#D9F26B] px-5 text-[16px] font-semibold text-[#18181B] hover:bg-[#E6F79A] disabled:opacity-40";
export const paperBtn = "flex min-h-[52px] w-full items-center justify-center rounded-[2px] bg-[#F8F7F4] px-5 text-[16px] font-semibold text-[#18181B] hover:bg-white disabled:opacity-40";
export const ghostBtn = "flex min-h-12 w-full items-center justify-center rounded-[2px] border border-[#6E6D68] px-4 text-[15px] font-medium text-[#F8F7F4] hover:border-[#F8F7F4]";
export const quietLink = "inline-flex min-h-11 items-center justify-center text-[14px] text-[#CFCDC6] underline underline-offset-[3px] hover:text-[#F8F7F4]";
/** Toggle chips on dark (wants, true, paid). */
export const chip = "min-h-12 rounded-[2px] border border-[#6E6D68] px-2 text-[15px] font-medium text-[#F8F7F4] aria-pressed:border-[#D9F26B] aria-pressed:bg-[#D9F26B] aria-pressed:font-semibold aria-pressed:text-[#18181B]";

export function Mono({ children, dot = false, className = "" }: { children: ReactNode; dot?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] ${className}`}>
      {dot && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#D9F26B]" />}{children}
    </span>
  );
}

/** The dark lab page: a top bar with the part's name, its own count and Stop, then a thin progress line. */
export function LabScreen({ label, count, n, of, onStop, stopWord = "Stop", children, testid }: {
  label: string; count?: string; n?: number; of?: number; onStop?: () => void; stopWord?: string; children: ReactNode; testid?: string;
}) {
  return (
    <section data-testid={testid} className={`${L.bg} ${L.text} flex min-h-[calc(100dvh-7rem)] flex-col md:min-h-[calc(100dvh-4rem)]`}>
      <div className="mx-auto flex w-full max-w-[760px] items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <Mono dot className="text-[#D9F26B]">{label}</Mono>
        {count && <span className={`text-[13px] tabular-nums ${L.soft}`} data-testid="lab-count">{count}</span>}
        {onStop ? <button type="button" onClick={onStop} className={`min-h-11 px-3 text-[14px] ${L.soft} hover:text-[#F8F7F4]`} data-testid="lab-stop">{stopWord}</button> : <span className="w-11" />}
      </div>
      {of !== undefined && <div className={`h-[3px] ${L.track}`} aria-hidden="true"><div className="h-[3px] bg-[#D9F26B]" style={{ width: `${((n ?? 0) / of) * 100}%` }} /></div>}
      <div className="mx-auto flex w-full max-w-[760px] flex-1 flex-col gap-5 px-4 pb-8 pt-5 sm:px-6">{children}</div>
    </section>
  );
}

/** One clip on the dark screens: a video (YouTube's own player, set start and end) or a written post. */
export function ClipView({ c, compact = false, onReport, label }: { c: Clip; compact?: boolean; onReport?: () => void; label?: string }) {
  const report = onReport && (
    <button type="button" onClick={onReport} className="min-h-11 px-2 text-[13px] text-[#A9A79F] underline underline-offset-[3px] hover:text-[#F8F7F4]" data-testid="lab-report">Report</button>
  );
  if (c.kind === "video") {
    return (
      <div data-testid={`clip-${c.id}`}>
        <div className={`stripes relative flex items-center justify-center ${compact ? "h-40" : "aspect-video"}`}>
          {label && <span className="absolute left-3 top-3 bg-[#F8F7F4] px-2 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#18181B]">{label}</span>}
          {c.youtube
            ? <iframe title={c.title} className="absolute inset-0 h-full w-full" allow="encrypted-media; picture-in-picture" allowFullScreen
                src={`https://www.youtube-nocookie.com/embed/${c.youtube}?start=${c.start ?? 0}${c.end ? `&end=${c.end}` : ""}&cc_load_policy=1&rel=0`} />
            : <span className="px-6 text-center font-mono text-[12px] text-[#A9A79F]">{c.title}</span>}
        </div>
        <div className="flex items-center justify-between gap-3 pt-1">
          <span className="font-mono text-[11px] text-[#A9A79F]">{c.topic} · video{c.youtube ? " · captions in the player" : ""}</span>{report}
        </div>
        {c.transcript && <details className="mt-1 text-[14px] text-[#CFCDC6]"><summary className="min-h-11 cursor-pointer py-2 underline underline-offset-[3px]">Read the transcript</summary><p className="whitespace-pre-line pb-2">{c.transcript}</p></details>}
      </div>
    );
  }
  return (
    <article data-testid={`clip-${c.id}`} className={`relative bg-[#FFFEFB] text-[#18181B] ${compact ? "p-4" : "p-5 sm:p-6"}`}>
      {label && <span className="absolute right-3 top-3 bg-[#18181B] px-2 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#F8F7F4]">{label}</span>}
      <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#63625D]">
        <span aria-hidden="true" className="text-[16px] normal-case tracking-normal">{c.emoji}</span>Written post · {c.topic}
      </div>
      <h2 className={`mt-2 font-serif font-normal leading-tight ${compact ? "text-[19px]" : "text-[24px] sm:text-[28px]"}`}>{c.title}</h2>
      {!compact && <p className="mt-3 text-[16px] leading-relaxed text-[#3F3E3A]">{c.body}</p>}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] text-[#63625D]">Posted by {c.by}</p>
        {c.paidBy && <p className="border border-[#18181B] px-2 py-0.5 text-[12px] font-semibold">Paid for by {c.paidBy}</p>}
      </div>
      {report && <div className="mt-1 flex justify-end [&_button]:text-[#63625D] [&_button:hover]:text-[#18181B]">{report}</div>}
    </article>
  );
}

/** A light Sorting Room page (follows Best in Class's own colours). */
export function RoomScreen({ label, back, children, testid, wide = false }: { label: string; back?: { onClick: () => void; words: string }; children: ReactNode; testid?: string; wide?: boolean }) {
  return (
    <section data-testid={testid} className={`mx-auto w-full ${wide ? "max-w-[1040px]" : "max-w-[720px]"} px-4 pb-14 pt-4 sm:px-8`}>
      <div className="flex min-h-12 items-center justify-between gap-3">
        {back ? <button type="button" onClick={back.onClick} className="-ml-2 inline-flex min-h-11 items-center gap-1.5 px-2 text-[14px] text-ink hover:underline" data-testid="sr-back">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none"><path d="M13 4l-6 6 6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>{back.words}</button> : <span />}
        <Mono className="text-green">{label}</Mono>
      </div>
      <div className="mt-3 flex flex-col gap-6">{children}</div>
    </section>
  );
}

/** Light-screen version of a clip (the Sorting Room). */
export function ClipLight({ c }: { c: Clip }) {
  return (
    <article data-testid={`clip-${c.id}`} className="border border-line bg-card p-5 sm:p-6">
      <div className="kicker flex items-center gap-2"><span aria-hidden="true" className="text-[16px] normal-case tracking-normal">{c.emoji}</span>{c.kind === "video" ? "Video" : "Written post"} · {c.topic}</div>
      <h2 className="mt-2 font-serif text-[24px] font-normal leading-tight text-ink">{c.title}</h2>
      <p className="mt-3 text-[16px] leading-relaxed text-ink2">{c.body}</p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] text-muted">Posted by {c.by}</p>
        {c.paidBy && <p className="border border-ink px-2 py-0.5 text-[12px] font-semibold text-ink">Paid for by {c.paidBy}</p>}
      </div>
    </article>
  );
}

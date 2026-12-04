// One clip, shown with no frame label (the point is to sort it yourself).
import type { Clip } from "@/lib/lab";

export function ClipCard({ c, small = false }: { c: Clip; small?: boolean }) {
  return (
    <article data-testid={`clip-${c.id}`} className={`border border-line bg-sheet ${small ? "p-3" : "p-5 sm:p-6"}`}>
      <div className="flex items-center gap-2 text-[12px] uppercase tracking-[0.12em] text-muted">
        <span aria-hidden="true" className="text-[18px] normal-case tracking-normal">{c.emoji}</span>{c.topic}
      </div>
      <h3 className={`mt-2 font-serif text-ink ${small ? "text-[17px] leading-snug" : "text-[22px] leading-tight sm:text-[26px]"}`}>{c.title}</h3>
      {!small && <p className="mt-3 text-[16px] leading-relaxed text-ink2">{c.body}</p>}
      <p className="mt-3 text-[13px] text-muted">By {c.by}{c.paidBy ? <> · <strong className="font-medium text-ink">Paid for by {c.paidBy}</strong></> : null}</p>
    </article>
  );
}

export function PreviewNote({ children }: { children?: React.ReactNode }) {
  return (
    <p data-testid="lab-preview" className="border border-line bg-hover px-3 py-2 text-[13px] text-ink2">
      <strong className="font-medium text-ink">Preview.</strong> {children ?? "These are made-up sample clips, and nothing you do here is saved yet."}
    </p>
  );
}

export function Bar({ n, of }: { n: number; of: number }) {
  return (
    <div className="flex items-center gap-3 text-[13px] text-muted" aria-label={`Clip ${Math.min(n + 1, of)} of ${of}`}>
      <div className="h-1 flex-1 bg-line"><div className="h-1 bg-ink transition-all" style={{ width: `${(n / of) * 100}%` }} /></div>
      <span>{Math.min(n + 1, of)} of {of}</span>
    </div>
  );
}

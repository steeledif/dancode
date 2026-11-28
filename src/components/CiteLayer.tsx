"use client";
// Highlight to cite (docs/ARCHITECTURE.md §13): select a passage inside anything marked data-cite,
// a Cite button appears just below the selection (clear of the phone's own copy menu above it),
// and the pop-up carries the passage into My Studio with attribution and an optional private note.
import { useEffect, useRef, useState } from "react";
import { useStudio } from "@/lib/studio";
import { btn } from "./ui";

type Pick = { text: string; source: string; author: string; href: string; self: boolean; x: number; y: number };
const MAX = 600;

function citableOf(node: Node | null): HTMLElement | null {
  const el = node instanceof HTMLElement ? node : node?.parentElement ?? null;
  return el?.closest<HTMLElement>("[data-cite]") ?? null;
}

export default function CiteLayer() {
  const { addCitation, say } = useStudio();
  const [pick, setPick] = useState<Pick | null>(null);
  const [open, setOpen] = useState<Pick | null>(null);
  const [note, setNote] = useState("");
  const noteRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let t: number | undefined;
    const read = () => {
      const sel = window.getSelection();
      const text = sel?.toString().replace(/\s+/g, " ").trim() ?? "";
      if (!sel || sel.isCollapsed || sel.rangeCount === 0 || text.length < 3) return setPick(null);
      const a = citableOf(sel.anchorNode), f = citableOf(sel.focusNode);
      if (!a || a !== f) return setPick(null);
      const r = sel.getRangeAt(0).getBoundingClientRect();
      setPick({
        text: text.length > MAX ? text.slice(0, MAX) + "…" : text,
        source: a.dataset.citeSource ?? "", author: a.dataset.citeAuthor ?? "", href: a.dataset.citeHref ?? "",
        self: a.dataset.citeSelf === "true",
        x: Math.min(window.innerWidth - 90, Math.max(90, r.left + r.width / 2)),
        y: Math.min(window.innerHeight - 56, r.bottom + 60 < window.innerHeight ? r.bottom + 10 : Math.max(8, r.top - 54)),
      });
    };
    const soon = () => { window.clearTimeout(t); t = window.setTimeout(read, 180); };
    const hide = () => setPick(null);
    document.addEventListener("selectionchange", soon);
    window.addEventListener("scroll", hide, { passive: true });
    return () => { document.removeEventListener("selectionchange", soon); window.removeEventListener("scroll", hide); window.clearTimeout(t); };
  }, []);

  useEffect(() => {
    if (!open) return;
    noteRef.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  const cite = () => {
    if (!open) return;
    addCitation({ passage: open.text, note: note.trim(), source: open.source, author: open.author, href: open.href });
    say(`Cited in My Studio. ${open.author} is told privately, never publicly.`);
    setOpen(null);
    setNote("");
    window.getSelection()?.removeAllRanges();
  };

  return (
    <>
      {pick && !open && (
        <div className="fixed z-40 -translate-x-1/2" style={{ left: pick.x, top: pick.y }}>
          {pick.self ? (
            <span className="block rounded-[2px] bg-ink px-3 py-2 text-xs text-paper shadow-lg">You can’t cite your own note</span>
          ) : (
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { setOpen(pick); setPick(null); }}
              className="min-h-11 rounded-[2px] bg-green px-4 text-sm font-medium text-paper shadow-lg hover:bg-green-dark">
              Cite
            </button>
          )}
        </div>
      )}
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-4 sm:items-center" onClick={() => setOpen(null)}>
          <div role="dialog" aria-modal="true" aria-labelledby="cite-title" onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg border border-line bg-sheet p-6 shadow-xl sm:p-8">
            <div id="cite-title" className="kicker !text-sienna">Cite in My Studio</div>
            <blockquote className="my-4 border-l-2 border-green pl-4 font-serif text-lg leading-snug">“{open.text}”</blockquote>
            <div className="mb-5 text-[13px] text-muted">From “{open.source}” by {open.author}</div>
            <label className="mb-1.5 block text-[13px] font-medium" htmlFor="cite-note">Your note (optional, private)</label>
            <textarea id="cite-note" ref={noteRef} value={note} onChange={(e) => setNote(e.target.value)} rows={3}
              placeholder="Why does this stay with you?"
              className="w-full resize-y border border-line bg-card px-3 py-2 font-serif text-base" />
            <p className="mt-3 text-xs text-muted">The author is told privately. Citations are never counted in public.</p>
            <div className="mt-5 flex flex-wrap justify-end gap-3">
              <button type="button" className={btn.outline} onClick={() => setOpen(null)}>Cancel</button>
              <button type="button" className={btn.primary} onClick={cite}>Cite with attribution</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

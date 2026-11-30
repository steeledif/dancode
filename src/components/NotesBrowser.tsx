"use client";
// Your notes: search, filter, sort, group, and open one in full to read, edit, share or delete.
// Compact in the pop-up (the list, then one note); side by side on the full Studio page.
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { FORMATS, PILLARS, dayMonth, pillarOf, sourceOf, type Format, type Note, type PillarId, done } from "@/lib/content";
import { pillarOfNote, useStudio } from "@/lib/studio";
import { titleOf } from "./Composer";
import { VideoPlayer, useMedia } from "./Embed";
import { PillarGlyph, btn, chipClass } from "./ui";

const secsOf = (stamp?: string) => {
  if (!stamp) return 0;
  const p = stamp.split(":").map(Number);
  return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : (p[0] || 0) * 60 + (p[1] || 0);
};

export default function NotesBrowser({ compact = false, start }: { compact?: boolean; /** A note to open first (from its address). */ start?: string }) {
  const { notes, classmate, ready } = useStudio();
  const [q, setQ] = useState("");
  const [fmt, setFmt] = useState<Format | "all">("all");
  const [pillar, setPillar] = useState<PillarId | "all">("all");
  const [vis, setVis] = useState<"all" | "shared" | "private">("all");
  const [newest, setNewest] = useState(true);
  const [grouped, setGrouped] = useState(false);
  const [openId, setOpen] = useState<string | null>(start ?? null);
  const viewBox = useRef<HTMLDivElement>(null);
  // In the full Studio each open note has its own address (/studio?note=<id>), so it can be bookmarked or linked to.
  const setOpenId = (id: string | null) => {
    setOpen(id);
    if (!compact) try { window.history.replaceState(null, "", id ? `/studio?note=${encodeURIComponent(id)}` : "/studio"); } catch { /* fine */ }
  };
  const arrived = notes.some((n) => n.id === start);
  useEffect(() => {
    if (!compact && start && arrived && window.innerWidth < 1024) viewBox.current?.scrollIntoView({ block: "start" });
  }, [compact, start, arrived]);

  const shown = useMemo(() => {
    const words = q.toLowerCase().trim();
    return notes
      .filter((n) => fmt === "all" || n.format === fmt)
      .filter((n) => pillar === "all" || pillarOfNote(n) === pillar)
      .filter((n) => vis === "all" || (vis === "shared" ? n.shared : !n.shared))
      .filter((n) => !words || `${n.title} ${n.body} ${titleOf(n.workId)}`.toLowerCase().includes(words))
      .sort((a, b) => (newest ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
  }, [notes, q, fmt, pillar, vis, newest]);

  const groups = grouped
    ? [...new Set(shown.map((n) => n.workId))].map((w) => ({ key: w || "free", title: w ? titleOf(w) : "Free-standing notes", items: shown.filter((n) => n.workId === w) }))
    : [{ key: "all", title: "", items: shown }];
  const order = groups.flatMap((g) => g.items);
  const current = order.find((n) => n.id === openId) ?? (compact ? undefined : order[0]);

  const filters = (
    <div className="flex flex-col gap-3">
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your notes…" aria-label="Search your notes"
        className="min-h-10 w-full border border-line bg-card px-3 text-sm" />
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Kind of note">
        <button type="button" className={chipClass(fmt === "all")} aria-pressed={fmt === "all"} onClick={() => setFmt("all")}>All kinds</button>
        {FORMATS.map((f) => <button key={f} type="button" className={chipClass(fmt === f)} aria-pressed={fmt === f} onClick={() => setFmt(f)}>{done(f)}</button>)}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-[13px]">
        <select aria-label="Pillar" className="min-h-9 border border-line bg-card px-2" value={pillar} onChange={(e) => setPillar(e.target.value as PillarId | "all")}>
          <option value="all">All pillars</option>{PILLARS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select aria-label="Shared or private" className="min-h-9 border border-line bg-card px-2" value={vis} onChange={(e) => setVis(e.target.value as typeof vis)}>
          <option value="all">Shared and private</option><option value="shared">Shared only</option><option value="private">Private only</option>
        </select>
        <button type="button" className="min-h-9 border-b border-ink px-1" onClick={() => setNewest(!newest)}>{newest ? "Newest first ↓" : "Oldest first ↑"}</button>
        <label className="flex items-center gap-1.5"><input type="checkbox" checked={grouped} onChange={(e) => setGrouped(e.target.checked)} /> Group by what they’re about</label>
      </div>
    </div>
  );

  const list = (
    <div className="flex flex-col">
      {order.length === 0 && <p className="py-6 font-serif italic text-muted">{notes.length ? "No notes match. Try clearing the search or filters." : "No notes yet."}</p>}
      {groups.map((g) => (
        <div key={g.key}>
          {g.title && <div className="kicker border-b border-ink pb-1.5 pt-5">{g.title}</div>}
          {g.items.map((n) => <NoteRow key={n.id} n={n} on={!compact && current?.id === n.id} onOpen={() => setOpenId(n.id)} />)}
        </div>
      ))}
    </div>
  );

  const view = current && (
    <NoteView key={current.id} n={current} classmate={classmate} compact={compact} onBack={compact ? () => setOpenId(null) : undefined}
      prev={order[order.indexOf(current) - 1]} next={order[order.indexOf(current) + 1]} onGo={(id) => setOpenId(id)} onGone={() => setOpenId(null)} />
  );

  if (compact) return current ? view! : <div className="flex flex-col gap-4">{filters}{list}</div>;
  return (
    <div className="flex flex-col gap-6">
      {filters}
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        {list}
        <div ref={viewBox} className="scroll-mt-28 lg:sticky lg:top-24">{ready && start && !arrived && openId === start && <p className="mb-3 border border-line bg-card px-4 py-3 text-[13px] text-ink2">That note isn’t in this browser’s Studio. Until accounts arrive, notes are kept on the device they were written on.</p>}{view ?? null}</div>
      </div>
    </div>
  );
}

function NoteRow({ n, on, onOpen }: { n: Note; on: boolean; onOpen: () => void }) {
  const pid = pillarOfNote(n), p = pid && pillarOf(pid);
  return (
    <button type="button" onClick={onOpen} aria-current={on ? "true" : undefined}
      className={`flex w-full flex-col gap-1 border-b border-l-2 border-b-line px-4 py-3.5 text-left hover:bg-[#f2f0ea] ${on ? "bg-sheet" : "border-l-transparent"}`}
      style={on && p ? { borderLeftColor: p.colour } : undefined}>
      <span className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.12em]">
        <span className="flex items-center gap-1.5" style={{ color: p?.colour ?? "#6E6D68" }}>{pid && <PillarGlyph id={pid} size={9} />}{done(n.format)}{p ? ` · ${p.short}` : ""}</span>
        <span className={n.shared ? "text-green" : "font-medium text-muted"}>{n.shared ? "Shared" : "Private"}</span>
      </span>
      <span className="font-serif text-lg leading-snug">{n.title}</span>
      <span className="line-clamp-2 text-[13px] text-ink2">{n.body}</span>
      <span className="text-xs text-muted">{n.workId ? `“${titleOf(n.workId)}” · ` : ""}{dayMonth(n.date)}</span>
    </button>
  );
}

function NoteView({ n, classmate, compact, onBack, prev, next, onGo, onGone }: {
  n: Note; classmate: boolean; compact: boolean; onBack?: () => void; prev?: Note; next?: Note; onGo: (id: string) => void; onGone: () => void;
}) {
  const { updateNote, toggleShare, removeNote, say, setOpen: setStudioOpen } = useStudio();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(n.body);
  const pid = pillarOfNote(n), p = pid && pillarOf(pid);
  const src = sourceOf(n.workId);
  const jump = src && n.stamp && !src.href.startsWith("/commons") ? `${src.href}?t=${secsOf(n.stamp)}` : null;

  return (
    <article className={`flex flex-col gap-4 border border-line border-t-4 ${compact ? "p-4" : "p-6"}`} style={{ borderTopColor: p?.colour ?? "#E4E2DD", background: p?.tint ?? "#FBF9F3" }}>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        {onBack ? <span className="flex flex-wrap gap-x-4 gap-y-1"><button type="button" className="text-muted hover:text-ink" onClick={onBack}>← All notes</button><Link href={`/studio?note=${encodeURIComponent(n.id)}`} onClick={() => setStudioOpen(false)} className="text-green hover:text-ink">Open on its own page →</Link></span> : <span />}
        <span className="flex gap-2">
          <button type="button" disabled={!prev} onClick={() => prev && onGo(prev.id)} className="min-h-8 border border-line bg-card px-2.5 disabled:opacity-40">‹ Previous</button>
          <button type="button" disabled={!next} onClick={() => next && onGo(next.id)} className="min-h-8 border border-line bg-card px-2.5 disabled:opacity-40">Next ›</button>
        </span>
      </div>
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: p?.colour ?? "#6E6D68" }}>{pid && <PillarGlyph id={pid} />}{done(n.format)}{p ? ` · ${p.name}` : ""} · {n.shared ? "Shared in The Commons" : "Private"}</div>
      <h3 className="font-serif text-[26px] font-normal leading-tight">{n.title}</h3>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {n.img && <img src={n.img} alt={n.body} className="max-h-80 w-full border border-line bg-card object-contain p-3" />}
      {n.format === "Voice Note" && <div className="text-xs text-muted">Voice note{n.dur ? ` · ${n.dur}` : ""} · transcript below</div>}
      {n.stamp && <NoteClip id={n.workId} at={secsOf(n.stamp)} />}
      {editing ? (
        <>
          <textarea aria-label="Edit note" value={text} onChange={(e) => setText(e.target.value)} className={`min-h-48 w-full resize-y border border-line bg-card p-3 font-serif text-[17px] leading-relaxed ${n.format === "Poem" ? "text-center" : ""}`} />
          <div className="flex gap-3">
            <button type="button" className={btn.primary} onClick={() => { const b = text.trim(); if (!b) return; updateNote(n.id, { body: b, title: b.split("\n")[0].replace(/^\[\d+:\d+(:\d+)?\]\s*/, "").slice(0, 60) || n.format }); setEditing(false); say("Saved."); }}>Save</button>
            <button type="button" className={btn.outline} onClick={() => { setText(n.body); setEditing(false); }}>Cancel</button>
          </div>
        </>
      ) : (
        <div data-cite="" data-cite-self="true" data-cite-source={n.title} data-cite-author="You"
          className={`whitespace-pre-line font-serif text-[18px] leading-[1.7] ${n.format === "Poem" ? "text-center" : ""} ${n.format === "Sketch" ? "italic" : ""}`}>{n.body}</div>
      )}
      <div className="text-[13px] text-ink2">
        {src ? <>About <Link href={src.href} className="underline underline-offset-4">“{src.title}”</Link></> : "Free-standing note"}
        {n.stamp && <> · at {n.stamp}</>} · {dayMonth(n.date)}
        {jump && <> · <Link href={jump} className="text-green underline underline-offset-4">Go to {n.stamp} in the {src!.href.startsWith("/class") ? "class" : "lecture"}</Link></>}
      </div>
      {!editing && (
        <div className="flex flex-wrap items-center gap-4 border-t border-line pt-3 text-[13px]">
          <button type="button" className="text-green underline underline-offset-4" onClick={() => { setText(n.body); setEditing(true); }}>Edit</button>
          {classmate ? (
            <button type="button" className="text-green underline underline-offset-4" onClick={() => { toggleShare(n.id); say(n.shared ? "Back to private. It’s no longer in The Commons." : "Shared in The Commons."); }}>
              {n.shared ? "Make private again" : "Share in The Commons"}
            </button>
          ) : <span className="text-muted">Sharing opens at Classmate</span>}
          <button type="button" className="ml-auto text-muted underline underline-offset-4 hover:text-ink"
            onClick={() => { if (window.confirm("Delete this note? This can’t be undone.")) { removeNote(n.id); onGone(); say("Note deleted."); } }}>Delete</button>
        </div>
      )}
    </article>
  );
}

/** The moment a note was tagged to: a short clip, 30 seconds either side. */
function NoteClip({ id, at }: { id: string; at: number }) {
  const m = useMedia(id);
  if (!m?.mins) return null;
  const clip: [number, number] = [Math.max(0, at - 30), Math.min(m.mins * 60, at + 30)];
  return (
    <div>
      <div className="kicker mb-1.5">The moment you wrote about</div>
      <VideoPlayer m={m} clip={clip} compact />
    </div>
  );
}

"use client";
// A Fellow's Classroom section in My Studio (docs/ARCHITECTURE.md §12): plan a series, upload each class
// with its Doorway, mark the series complete, then publish one class at a time.
import Link from "next/link";
import { useState } from "react";
import { YOU, completeChecks, doorwayOk, newId, pillarsOf, useBench, type FellowClass, type FellowSeries } from "@/lib/bench";
import { EVIDENCE, PILLARS, fullDate, pillarOf, type Evidence, type PillarId } from "@/lib/content";
import { Kicker, PillarGlyph, SectionBar, btn, tint } from "./ui";
import ThumbnailMaker from "./bench/ThumbnailMaker";
import { blankThumb, newPerson, type Thumb } from "@/lib/thumbs";

const input = "min-h-10 border border-line bg-card px-3 text-sm";
const label = "flex flex-col gap-1 text-xs font-medium text-ink2";
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const secs = (t: string) => { const [m, s] = t.split(":").map(Number); return (m || 0) * 60 + (s || 0); };
const today = () => new Date().toISOString().slice(0, 10);
const inTwoWeeks = () => { const d = new Date(); d.setDate(d.getDate() + 14); return d.toISOString().slice(0, 10); };

const STATUS: Record<FellowClass["status"], string> = { draft: "Not published", review: "With the editor for review", published: "Published", returned: "Sent back by the editor" };

export default function FellowClassroom() {
  const b = useBench();
  const [open, setOpen] = useState<string | null>(null);

  if (!b.previewFellow) {
    return (
      <div className="max-w-2xl">
        <SectionBar colour={pillarOf("philosophy").colour} />
        <h2 className="mb-2 font-serif text-2xl font-normal">Classroom tools for Fellows</h2>
        <p className="mb-4 font-serif text-lg text-ink2">Fellows are credentialed experts who also learn here. They plan a series of classes covering at least 2 pillars, upload each class with its Doorway, and publish them one at a time. Their first classes are reviewed by the editor.</p>
        <p className="mb-5 text-[13px] text-muted">Becoming a Fellow is approved by the editor once accounts exist. Until then you can try the tools as a preview.</p>
        <button type="button" className={btn.primary} onClick={() => b.set(() => ({ previewFellow: true }))}>Preview as a Fellow</button>
      </div>
    );
  }

  const cap = b.capOf(YOU.id);
  const submitted = b.series.flatMap((s) => s.classes).filter((c) => c.status === "published" || c.status === "review").length;
  const reviewsLeft = Math.max(0, b.reviewCountOf(YOU.id) - submitted);
  const update = (id: string, f: (s: FellowSeries) => FellowSeries) => b.set((x) => ({ series: x.series.map((s) => (s.id === id ? f(s) : s)) }));
  const addSeries = () => {
    const s: FellowSeries = { id: newId("s"), title: "", topicId: b.allTopics[0]?.id ?? "", complete: false, classes: [] };
    b.set((x) => ({ series: [...x.series, s] }));
    setOpen(s.id);
  };

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-6 border border-line bg-sheet px-6 py-5">
        <div className="max-w-xl">
          <Kicker className="mb-1">{b.isHost ? "Fellow and Host" : "Fellow"} · preview</Kicker>
          <p className="font-serif text-lg">
            {reviewsLeft > 0 ? `Your next ${reviewsLeft} published ${reviewsLeft === 1 ? "class goes" : "classes go"} to the editor for review first. After that, you publish directly.` : "You publish directly; the editor can still review anything that’s reported."}
          </p>
          {b.hostCandidate && <p className="mt-2 text-[13px] text-green">You have 2 complete series, so the editor has been asked to consider you as a Host.</p>}
          {b.isHost && <p className="mt-2 text-[13px] text-green">You’re a Host: you’ll be able to go live in the Classroom when live classes arrive (build step 8).</p>}
        </div>
        <div className="text-[13px] text-ink2">
          <div className="font-medium">Video hosting allowance</div>
          {cap === null ? <div>No cap · {b.hoursUsed.toFixed(1)} hours uploaded</div> : <div>{b.hoursUsed.toFixed(1)} of {cap} hours used this month</div>}
          <button type="button" className="mt-2 text-xs text-muted underline underline-offset-4" onClick={() => b.set(() => ({ previewFellow: false }))}>Leave the Fellow preview</button>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
        <div><SectionBar colour={pillarOf("history").colour} /><h2 className="font-serif text-2xl font-normal">Your series</h2></div>
        <button type="button" className={btn.outline} onClick={addSeries}>Plan a new series</button>
      </div>
      {b.series.length === 0 && <p className="font-serif italic text-muted">No series yet. A series covers at least 2 pillars; one topic is fine.</p>}

      <div className="flex flex-col gap-4">
        {b.series.map((s) => {
          const pillars = pillarsOf(s);
          const isOpen = open === s.id;
          const published = s.classes.filter((c) => c.status === "published").length;
          return (
            <div key={s.id} className="border border-line">
              <button type="button" onClick={() => setOpen(isOpen ? null : s.id)} aria-expanded={isOpen}
                className="flex w-full flex-wrap items-center justify-between gap-3 bg-card px-5 py-4 text-left hover:bg-hover">
                <span>
                  <span className="block font-serif text-xl">{s.title || "Untitled series"}</span>
                  <span className="text-[13px] text-muted">{s.complete ? "Complete" : "Planning"} · {s.classes.length} classes · {published} published · {b.allTopics.find((t) => t.id === s.topicId)?.title ?? "no topic"}</span>
                </span>
                <span className="flex flex-wrap gap-1.5">{pillars.map((p) => <span key={p} className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] text-white" style={{ background: pillarOf(p).colour }}>{pillarOf(p).short}</span>)}</span>
              </button>
              {isOpen && <SeriesEditor s={s} update={(f) => update(s.id, f)} reviewsLeft={reviewsLeft} cap={cap} onDelete={() => { b.set((x) => ({ series: x.series.filter((y) => y.id !== s.id) })); setOpen(null); }} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SeriesEditor({ s, update, reviewsLeft, cap, onDelete }: {
  s: FellowSeries; update: (f: (s: FellowSeries) => FellowSeries) => void; reviewsLeft: number; cap: number | null; onDelete: () => void;
}) {
  const b = useBench();
  const [newTopic, setNewTopic] = useState({ title: "", line: "" });
  const [msg, setMsg] = useState("");
  const checks = completeChecks(s);
  const setClass = (id: string, patch: Partial<FellowClass>) => update((x) => ({ ...x, classes: x.classes.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
  const addClass = () => update((x) => ({ ...x, classes: [...x.classes, {
    id: newId("fc"), title: "", pillar: pillarsOf(x)[0] === "body" ? "medicine" : "body", mins: 30, doorway: { kind: "section", start: 0, end: 180 },
    mechanism: "", ev: 2, prompt: "", plannedDate: inTwoWeeks(), status: "draft",
  }] }));
  const chooseVideo = (c: FellowClass, file?: File) => {
    if (!file) return;
    const already = c.video ? c.mins / 60 : 0;
    if (cap !== null && b.hoursUsed - already + c.mins / 60 > cap) return setMsg(`That would go over your hosting allowance of ${cap} hours a month. Ask the editor to raise it.`);
    setClass(c.id, { video: file.name }); setMsg("");
  };
  const publish = (c: FellowClass, i: number) => {
    const toReview = i < reviewsLeft;
    setClass(c.id, toReview ? { status: "review", note: undefined } : { status: "published", published: today(), note: undefined });
    setMsg(toReview ? `“${c.title}” is with the editor for review.` : `“${c.title}” is published in Classes.`);
  };
  const complete = s.complete;
  let queued = 0;

  return (
    <div className="flex flex-col gap-6 border-t border-line p-5">
      <div className="grid gap-4 md:grid-cols-2">
        <label className={label}>Series title<input className={input} value={s.title} onChange={(e) => update((x) => ({ ...x, title: e.target.value }))} /></label>
        <label className={label}>Topic (one is fine; you can create your own)
          <select className={input} value={s.topicId} disabled={complete} onChange={(e) => update((x) => ({ ...x, topicId: e.target.value }))}>
            {b.allTopics.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
          </select></label>
        {!complete && (
          <div className="flex flex-wrap items-end gap-3 md:col-span-2">
            <label className={`${label} min-w-56 flex-1`}>Or create a new topic<input className={input} value={newTopic.title} onChange={(e) => setNewTopic({ ...newTopic, title: e.target.value })} placeholder="Topic title" /></label>
            <label className={`${label} min-w-56 flex-[2]`}>One line about it<input className={input} value={newTopic.line} onChange={(e) => setNewTopic({ ...newTopic, line: e.target.value })} /></label>
            <button type="button" className={btn.outline} onClick={() => {
              if (!newTopic.title.trim()) return;
              const id = newId("ct");
              b.set((x) => ({ topics: [...x.topics, { id, title: newTopic.title.trim(), subtitle: newTopic.line.trim(), date: today(), owner: `A series by ${YOU.name}` }] }));
              update((x) => ({ ...x, topicId: id }));
              setNewTopic({ title: "", line: "" });
            }}>Create topic</button>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4">
        {s.classes.map((c, n) => {
          const tags = b.tags[c.pillar] ?? [];
          const canPublish = complete && (c.status === "draft" || c.status === "returned");
          const order = canPublish ? queued++ : 0;
          return (
            <div key={c.id} className="tint-bg border border-line p-4" style={tint(pillarOf(c.pillar))}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: pillarOf(c.pillar).colour }}><PillarGlyph id={c.pillar} />Class {n + 1} · {pillarOf(c.pillar).short}</span>
                <span className={`text-xs font-medium ${c.status === "published" ? "text-green" : c.status === "returned" ? "text-sienna" : "text-muted"}`}>{complete && c.status === "draft" ? "Coming soon in Classes" : STATUS[c.status]}</span>
              </div>
              {c.status === "returned" && c.note && <p className="mb-3 bg-card px-3 py-2 text-[13px] text-sienna">Editor’s note: {c.note}</p>}
              <div className="grid gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_100px_150px]">
                <label className={label}>Title<input className={input} value={c.title} onChange={(e) => setClass(c.id, { title: e.target.value })} /></label>
                <label className={label}>Pillar<select className={input} value={c.pillar} disabled={complete} onChange={(e) => setClass(c.id, { pillar: e.target.value as PillarId, tag: undefined })}>{PILLARS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
                <label className={label}>Tag<select className={input} value={c.tag ?? ""} onChange={(e) => setClass(c.id, { tag: e.target.value || undefined })}><option value="">No tag</option>{tags.map((t) => <option key={t}>{t}</option>)}</select></label>
                <label className={label}>Length (min)<input type="number" min={1} className={input} value={c.mins} disabled={!!c.video} onChange={(e) => setClass(c.id, { mins: Math.max(1, Number(e.target.value) || 1) })} /></label>
                <label className={label}>Planned date<input type="date" className={input} value={c.plannedDate} onChange={(e) => setClass(c.id, { plannedDate: e.target.value })} /></label>
              </div>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <label className={label}>Video
                  <span className="flex flex-wrap items-center gap-2">
                    <input type="file" accept="video/*" className="max-w-full text-xs" onChange={(e) => chooseVideo(c, e.target.files?.[0])} />
                    {c.video && <span className="text-xs text-green">✓ {c.video}</span>}
                  </span>
                  <span className="font-normal text-muted">Video hosting arrives in build step 5; for now the file’s name and length are kept.</span>
                </label>
                <fieldset className="flex flex-col gap-2 text-xs">
                  <legend className="mb-1 font-medium text-ink2">Doorway (2–4 minutes)</legend>
                  <label className="flex items-center gap-2"><input type="radio" checked={c.doorway.kind === "section"} onChange={() => setClass(c.id, { doorway: { kind: "section", start: 0, end: 180 } })} /> Choose a section of the video</label>
                  {c.doorway.kind === "section" && (
                    <span className="flex items-center gap-2 pl-6">
                      from <input aria-label="Doorway start" className={`${input} w-20`} defaultValue={mmss(c.doorway.start)} onBlur={(e) => c.doorway.kind === "section" && setClass(c.id, { doorway: { ...c.doorway, start: secs(e.target.value) } })} />
                      to <input aria-label="Doorway end" className={`${input} w-20`} defaultValue={mmss(c.doorway.end)} onBlur={(e) => c.doorway.kind === "section" && setClass(c.id, { doorway: { ...c.doorway, end: secs(e.target.value) } })} />
                    </span>
                  )}
                  <label className="flex items-center gap-2"><input type="radio" checked={c.doorway.kind === "upload"} onChange={() => setClass(c.id, { doorway: { kind: "upload" } })} /> Upload a separate short Doorway</label>
                  {c.doorway.kind === "upload" && <input type="file" accept="video/*" className="pl-6 text-xs" onChange={(e) => e.target.files?.[0] && setClass(c.id, { doorway: { kind: "upload", file: e.target.files[0].name } })} />}
                  {!doorwayOk(c) && <span className="pl-6 text-sienna">{c.doorway.kind === "upload" ? "Choose the Doorway file." : "Make the section 2 to 4 minutes, inside the video."}</span>}
                </fieldset>
              </div>
              <div className="mt-3 grid gap-3 md:grid-cols-[minmax(0,2fr)_180px]">
                <label className={label}>The mechanism, in brief<textarea className={`${input} min-h-16 py-2`} value={c.mechanism} onChange={(e) => setClass(c.id, { mechanism: e.target.value })} /></label>
                <label className={label}>Evidence level<select className={input} value={c.ev} onChange={(e) => setClass(c.id, { ev: Number(e.target.value) as Evidence })}>{([1, 2, 3, 4, 5] as Evidence[]).map((k) => <option key={k} value={k}>{EVIDENCE[k].m} {EVIDENCE[k].k}</option>)}</select></label>
              </div>
              <label className={`${label} mt-3`}>Effort prompt<input className={input} value={c.prompt} onChange={(e) => setClass(c.id, { prompt: e.target.value })} /></label>
              <FellowThumb c={c} onChange={(thumb) => setClass(c.id, { thumb })} />
              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
                {canPublish && <button type="button" className={btn.primary} disabled={!c.title.trim()} onClick={() => publish(c, order)}>{order < reviewsLeft ? "Publish (goes to the editor first)" : "Publish"}</button>}
                {c.status === "published" && <Link href={`/class/${c.id}`} className="text-green underline underline-offset-4">Open in Classes · published {c.published ? fullDate(c.published) : ""}</Link>}
                {!complete && <button type="button" className="text-muted underline underline-offset-4" onClick={() => update((x) => ({ ...x, classes: x.classes.filter((y) => y.id !== c.id) }))}>Remove class</button>}
              </div>
            </div>
          );
        })}
        {!complete && <button type="button" className={`${btn.outline} self-start`} onClick={addClass}>Add a class</button>}
      </div>

      <div className="border-t border-line pt-4">
        {!complete ? (
          <>
            <div className="mb-2 text-sm font-medium">Before you can mark it complete</div>
            <ul className="mb-4 flex flex-col gap-1.5">
              {checks.map((k) => (
                <li key={k.label} className={`flex items-center gap-2 text-[13px] ${k.ok ? "text-green" : "text-muted"}`}>
                  <span aria-hidden="true" className="h-2 w-2 rounded-full border border-current" style={{ background: k.ok ? "currentColor" : "transparent" }} />{k.label}
                  <span className="sr-only">{k.ok ? " (done)" : " (not yet)"}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3">
              <button type="button" className={btn.primary} disabled={!checks.every((k) => k.ok) || !s.title.trim()}
                onClick={() => { update((x) => ({ ...x, complete: true })); setMsg(""); }}>
                Mark the series complete
              </button>
              <button type="button" className="text-xs text-muted underline underline-offset-4" onClick={() => { if (window.confirm("Delete this series?")) onDelete(); }}>Delete series</button>
            </div>
            {!s.title.trim() && <p className="mt-2 text-xs text-muted">Give the series a title too.</p>}
          </>
        ) : <p className="text-[13px] text-green">Complete. Publish your classes one at a time; unpublished ones show as “Coming soon” in Classes.</p>}
        <p aria-live="polite" className="mt-3 text-[13px] text-ink2">{msg}</p>
      </div>
    </div>
  );
}

/** A Fellow's thumbnail for one class: the straight-edged styles only (the diagonal ones are editorial). */
function FellowThumb({ c, onChange }: { c: FellowClass; onChange: (t: Thumb) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-3">
      <button type="button" className="text-xs text-green underline underline-offset-4" onClick={() => { if (!c.thumb) onChange(blankThumb({ title: c.title, pillar: c.pillar, people: [newPerson("")] })); setOpen(!open); }}>
        {open ? "Close the thumbnail maker" : c.thumb ? "Edit the thumbnail" : "Make the thumbnail"}
      </button>
      {open && c.thumb && <div className="mt-4 bg-paper p-3"><ThumbnailMaker value={c.thumb} onChange={onChange} fileName={c.title} /></div>}
    </div>
  );
}

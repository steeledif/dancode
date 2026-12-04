"use client";
// The Curator's Bench (docs/ARCHITECTURE.md §9.11). Editors only once accounts exist; a preview until then.
import Link from "next/link";
import { useState } from "react";
import { Kicker, PillarGlyph, SectionBar, btn, chipClass, tint } from "@/components/ui";
import { REVEAL_SOUNDS, YOU, edLiveLarge, newId, revealFile, useBench, type PlannedEditorial } from "@/lib/bench";
import {
  CLASSES, CONCEPTS, EDITORIALS, EVIDENCE, MEMBERS, PILLARS, SHARED, WORKS, dayMonth, endOf, fullDate, pillarOf,
  type ClassItem, type Evidence, type PillarId,
  done,
} from "@/lib/content";
import { useStudio } from "@/lib/studio";
import { UNIVERSITY_CHANNELS } from "@/lib/sources";
import { EventsBench } from "@/components/Events";
import Numbers from "@/components/bench/Numbers";
import { LectureFinder, LectureQueue, ThumbnailsPanel } from "@/components/bench/Lectures";
import { FRAMES, defaultFrame, type FrameId } from "@/lib/reading";

const input = "min-h-10 border border-line bg-card px-3 text-sm";
const label = "flex flex-col gap-1 text-xs font-medium text-ink2";
const TABS = [
  ["editorials", "Editorials"], ["suggest", "Suggest works"], ["tags", "Pillars & tags"], ["frames", "Frame labels"], ["margin", "Community Margin"], ["classes", "Lectures"],
  ["review", "Review"], ["fellows", "Fellows & Hosts"], ["moderation", "Moderation"], ["reveal", "Logo reveal"], ["health", "Health check"], ["numbers", "Numbers"], ["events", "Events"], ["settings", "Settings"],
] as const;
/** The five curator jobs (owner, 30 Nov 2026). The editor sees everything except "Suggest works", which is the curator's form. */
const CURATOR_TABS = ["review", "moderation", "suggest", "classes", "margin", "tags", "frames"];
type Tab = (typeof TABS)[number][0];

export default function BenchView() {
  const b = useBench();
  const { flagged } = useStudio();
  const [tabPicked, setTab] = useState<Tab>("editorials");
  const shown = TABS.filter(([k]) => (b.asCurator ? CURATOR_TABS.includes(k) : k !== "suggest"));
  const tab: Tab = shown.some(([k]) => k === tabPicked) ? tabPicked : shown[0][0];
  const reviewCount = b.series.flatMap((s) => s.classes).filter((c) => c.status === "review").length;
  const modCount = flagged.filter((id) => !b.hidden.includes(id) && !b.kept.includes(id)).length;
  const badge: Partial<Record<Tab, number>> = { review: reviewCount, moderation: modCount, fellows: b.hostCandidate ? 1 : 0 };

  return (
    <main className="mx-auto max-w-[1240px] px-4 pb-24 pt-10 sm:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Kicker className="mb-2">Editors only</Kicker>
          <h1 className="font-serif text-[clamp(34px,5vw,52px)] font-normal leading-tight">Curator’s Bench</h1>
        </div>
        <div className="flex max-w-md flex-col gap-3">
          <div className="flex self-start rounded-[2px] border border-line" role="group" aria-label="See the Bench as">
            {([[false, "Editor"], [true, "Curator (preview)"]] as const).map(([v, l]) => (
              <button key={l} type="button" aria-pressed={b.asCurator === v} onClick={() => b.set(() => ({ asCurator: v }))}
                className={`min-h-10 px-4 text-[13px] font-medium ${b.asCurator === v ? "bg-ink text-paper" : "bg-card text-ink hover:bg-hover"}`}>{l}</button>
            ))}
          </div>
          <p className="text-[13px] text-muted">Preview: until accounts arrive, changes here are kept only in this browser and only change what this browser shows. Editor sign-in comes with accounts.</p>
        </div>
      </div>
      {b.asCurator && (
        <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-3 border border-line bg-sheet px-5 py-4 text-[14px] text-ink2">
          <p className="flex-[1_1_320px]"><strong className="font-medium text-ink">You’re seeing what a curator sees.</strong> Curators recommend; the editor decides. In the full build, a curator’s choices here go to the editor to confirm, and they see only their own pillars.</p>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Your pillars">
            <span className="text-xs text-muted">Your pillars (up to 2)</span>
            {PILLARS.map((p) => {
              const on = b.curatorPillars.includes(p.id);
              return <button key={p.id} type="button" aria-pressed={on} className={chipClass(on)} style={on ? { background: p.colour, borderColor: p.colour } : undefined}
                onClick={() => b.set((s) => ({ curatorPillars: on ? s.curatorPillars.filter((x) => x !== p.id) : [...s.curatorPillars, p.id].slice(-2) }))}>{p.short}</button>;
            })}
          </div>
        </div>
      )}
      <p className="mb-4 text-sm"><Link href="/bench/lab" className="text-green underline underline-offset-4" data-testid="bench-lab-link">Frame Lab and Sorting Room tools</Link> <span className="text-muted">· clip library, results, gold set, case book</span></p>
      <div className="mb-8 flex gap-5 overflow-x-auto border-b border-line" role="tablist" aria-label="Curator’s Bench">
        {shown.map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`-mb-px whitespace-nowrap border-b-2 pb-3 text-sm font-medium ${tab === k ? "border-green text-green" : "border-transparent text-muted hover:text-ink"}`}>
            {l}{badge[k] ? <span className="ml-1.5 rounded-full bg-sienna px-1.5 text-[11px] text-white">{badge[k]}</span> : null}
          </button>
        ))}
      </div>
      {!b.ready ? <p className="text-muted">Loading…</p> : (
        <>
          {tab === "editorials" && <Editorials />}
          {tab === "suggest" && <Suggest />}
          {tab === "tags" && <Tags />}
          {tab === "frames" && <Frames />}
          {tab === "margin" && <Margin />}
          {tab === "classes" && <Imports />}
          {tab === "review" && <Review />}
          {tab === "fellows" && <Fellows />}
          {tab === "moderation" && <Moderation />}
          {tab === "reveal" && <Reveal />}
          {tab === "health" && <Health />}
          {tab === "numbers" && <Numbers />}
          {tab === "events" && <EventsBench />}
          {tab === "settings" && <Settings />}
        </>
      )}
    </main>
  );
}

function Section({ title, colour, children, note }: { title: string; colour: string; children: React.ReactNode; note?: string }) {
  return (
    <section className="mb-12">
      <SectionBar colour={colour} />
      <h2 className="mb-1 font-serif text-2xl font-normal">{title}</h2>
      {note && <p className="mb-5 max-w-2xl text-[13px] text-muted">{note}</p>}
      {children}
    </section>
  );
}

const num = (v: string, min = 1) => Math.max(min, Math.round(Number(v) || min));

/* ---------- Editorials ---------- */

function Editorials() {
  const b = useBench();
  const setOverride = (id: string, k: "weeks" | "live", v: number) =>
    b.set((s) => ({ edOverride: { ...s.edOverride, [id]: { ...s.edOverride[id], [k]: v } } }));
  const setPlanned = (id: string, patch: Partial<PlannedEditorial>) =>
    b.set((s) => ({ planned: s.planned.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
  const add = () => b.set((s) => {
    const last = [...s.planned].sort((a, c) => c.start.localeCompare(a.start))[0];
    const start = last ? endOf(last) : "2027-03-01";
    const d = new Date(start + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 1);
    const issue = Math.max(...EDITORIALS.map((e) => e.issue), ...s.planned.map((p) => p.issue)) + 1;
    return { planned: [...s.planned, { id: newId("ed"), issue, title: "", line: "", start: d.toISOString().slice(0, 10), weeks: 8, chapters: 4, live: 1 }] };
  });
  const planned = [...b.planned].sort((a, c) => a.start.localeCompare(c.start));
  return (
    <>
      <Suggestions />
      <Section title="Running and past editorials" colour={pillarOf("body").colour} note="Change how many weeks an editorial runs, or how many live classes it has. The dates on the site follow.">
        <div className="flex flex-col">
          {[...EDITORIALS].sort((a, c) => c.start.localeCompare(a.start)).map((e) => {
            const s = b.edSettings(e.id);
            return (
              <div key={e.id} className="grid items-end gap-4 border-b border-line py-4 md:grid-cols-[minmax(0,1fr)_110px_130px]">
                <div>
                  <div className="font-serif text-xl">Issue {e.issue} · {e.title}</div>
                  <div className="text-[13px] text-muted">{e.status === "running" ? "Running now" : "Archived as a Synthesis Path"} · {dayMonth(e.start)} – {fullDate(endOf({ start: e.start, weeks: s.weeks }))} · {e.chapters.length || 4} chapters</div>
                </div>
                <label className={label}>Weeks<input type="number" min={1} className={input} value={s.weeks} onChange={(ev) => setOverride(e.id, "weeks", num(ev.target.value))} /></label>
                <label className={label}>Live classes<input type="number" min={0} className={input} value={s.live} onChange={(ev) => setOverride(e.id, "live", num(ev.target.value, 0))} /></label>
              </div>
            );
          })}
        </div>
      </Section>
      <Section title="This issue’s live class" colour={pillarOf("history").colour} note="When the live class is, how long it runs, and when it shows large at the top of Live classes. The rest of the time it shows as a slim bar.">
        <div className="grid gap-4 border border-line bg-sheet p-4 md:grid-cols-[minmax(0,1.2fr)_110px_minmax(0,1.2fr)_110px] md:items-end">
          <label className={label}>Date and time<input type="datetime-local" className={input} value={b.edLive.at ?? ""} onChange={(e) => b.set((s) => ({ edLive: { ...s.edLive, at: e.target.value || null } }))} /></label>
          <label className={label}>Minutes<input type="number" min={15} className={input} value={b.edLive.mins} onChange={(e) => b.set((s) => ({ edLive: { ...s.edLive, mins: num(e.target.value, 15) } }))} /></label>
          <label className={label}>Show it large<select className={input} value={b.edLive.grow} onChange={(e) => b.set((s) => ({ edLive: { ...s.edLive, grow: e.target.value as "day" | "live" | "days" } }))}>
            <option value="day">On the day</option><option value="live">Only while it’s live</option><option value="days">From some days before</option></select></label>
          {b.edLive.grow === "days" && <label className={label}>Days before<input type="number" min={1} className={input} value={b.edLive.days} onChange={(e) => b.set((s) => ({ edLive: { ...s.edLive, days: num(e.target.value) } }))} /></label>}
        </div>
        <p className="mt-2 text-xs text-muted">{b.edLive.at ? "" : "No date set yet, so the preview treats it as today at 7pm. "}Right now it shows {edLiveLarge(b.edLive) ? "large" : "as a slim bar"}.</p>
      </Section>
      <Section title="Planned editorials" colour={pillarOf("frontier").colour} note={`Up to 12 planned ahead. Only the next one shows on the site, as “Coming next”. Each starts by itself on its start date. ${planned.length} of 12 planned.`}>
        <div className="flex flex-col gap-4">
          {planned.map((p) => (
            <div key={p.id} className="grid gap-3 border border-line bg-sheet p-4 md:grid-cols-[70px_minmax(0,1.4fr)_minmax(0,1.6fr)_150px_90px_90px_90px_auto] md:items-end">
              <div className="text-[13px] text-muted">Issue {p.issue}</div>
              <label className={label}>Title<input className={input} value={p.title} placeholder="Topic title" onChange={(e) => setPlanned(p.id, { title: e.target.value })} /></label>
              <label className={label}>One line about it<input className={input} value={p.line} onChange={(e) => setPlanned(p.id, { line: e.target.value })} /></label>
              <label className={label}>Starts<input type="date" className={input} value={p.start} onChange={(e) => setPlanned(p.id, { start: e.target.value })} /></label>
              <label className={label}>Weeks<input type="number" min={1} className={input} value={p.weeks} onChange={(e) => setPlanned(p.id, { weeks: num(e.target.value) })} /></label>
              <label className={label}>Chapters<input type="number" min={1} className={input} value={p.chapters} onChange={(e) => setPlanned(p.id, { chapters: num(e.target.value) })} /></label>
              <label className={label}>Live<input type="number" min={0} className={input} value={p.live} onChange={(e) => setPlanned(p.id, { live: num(e.target.value, 0) })} /></label>
              <button type="button" className={`${btn.quiet} self-center text-xs`} onClick={() => b.set((s) => ({ planned: s.planned.filter((x) => x.id !== p.id) }))}>Remove</button>
            </div>
          ))}
          <div className="text-[13px] text-muted">{b.nextPlanned ? <>Showing on the site as Coming next: <strong className="font-medium text-ink">{b.nextPlanned.title || "(untitled)"}</strong>, from {fullDate(b.nextPlanned.start)}.</> : "Nothing planned after the current editorial."}</div>
          <button type="button" className={`${btn.outline} self-start`} disabled={planned.length >= 12} onClick={add}>Plan an editorial</button>
          <p className="text-xs text-muted">Each planned editorial’s works (at least 3 pillars) are added once accounts and the content tools are in place.</p>
        </div>
      </Section>
    </>
  );
}

/* ---------- Pillars & tags ---------- */

function Tags() {
  const b = useBench();
  const [adding, setAdding] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const inUse = (pillar: PillarId, tag: string) =>
    Object.values(WORKS).filter((w) => w.pillar === pillar && b.tagShown(pillar, w.tag) === tag).length +
    b.allClasses.filter((c) => c.pillar === pillar && b.tagShown(pillar, c.tag) === tag).length;
  const rename = (pillar: PillarId, old: string, name: string) => {
    const n = name.trim();
    if (!n || n === old) return setEditing(null);
    b.set((s) => ({ tags: { ...s.tags, [pillar]: s.tags[pillar].map((t) => (t === old ? n : t)) }, tagAlias: { ...s.tagAlias, [`${pillar}|${old}`]: n } }));
    setEditing(null);
  };
  const retire = (pillar: PillarId, old: string, to: string) =>
    b.set((s) => ({ tags: { ...s.tags, [pillar]: s.tags[pillar].filter((t) => t !== old) }, tagAlias: { ...s.tagAlias, [`${pillar}|${old}`]: to || null } }));
  return (
    <Section title="Pillars & tags" colour={pillarOf("philosophy").colour} note="The six pillars never change. Each pillar can have as many tags as it needs; a work or class has one at most. Renaming updates everywhere. Retiring a tag in use asks where its works go.">
      <div className="grid gap-5 md:grid-cols-2">
        {PILLARS.map((p) => (
          <div key={p.id} className="tint-bg border border-line p-5" style={tint(p)}>
            <div className="mb-3 flex items-center gap-2 font-serif text-xl"><PillarGlyph id={p.id} size={12} />{p.name}</div>
            {(b.tags[p.id] ?? []).length === 0 && <p className="mb-3 text-[13px] text-muted">No tags yet.</p>}
            <ul className="mb-4 flex flex-col gap-2">
              {(b.tags[p.id] ?? []).map((t) => {
                const k = `${p.id}|${t}`, n = inUse(p.id, t);
                const others = (b.tags[p.id] ?? []).filter((x) => x !== t);
                return (
                  <li key={t} className="flex flex-wrap items-center gap-3 bg-card px-3 py-2">
                    {editing === k ? (
                      <>
                        <input autoFocus className={`${input} flex-1`} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && rename(p.id, t, draft)} aria-label="New name" />
                        <button type="button" className="text-xs text-green" onClick={() => rename(p.id, t, draft)}>Save</button>
                      </>
                    ) : (
                      <>
                        <span className="flex-1 font-medium">{t}</span>
                        <span className="text-xs text-muted">{n} in use</span>
                        <button type="button" className="text-xs text-green underline underline-offset-4" onClick={() => { setEditing(k); setDraft(t); }}>Rename</button>
                        <select aria-label={`Retire ${t}`} className="min-h-8 border border-line bg-card px-1 text-xs" value=""
                          onChange={(e) => { const v = e.target.value; if (v === "") return; retire(p.id, t, v === "__none" ? "" : v); }}>
                          <option value="">Retire…</option>
                          {n > 0 && others.map((o) => <option key={o} value={o}>Retire, move its works to “{o}”</option>)}
                          <option value="__none">{n > 0 ? "Retire, its works keep no tag" : "Retire"}</option>
                        </select>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="flex gap-2">
              <input className={`${input} flex-1`} placeholder="New tag" value={adding[p.id] ?? ""} onChange={(e) => setAdding({ ...adding, [p.id]: e.target.value })} aria-label={`New tag for ${p.name}`} />
              <button type="button" className={btn.outline} onClick={() => {
                const t = (adding[p.id] ?? "").trim();
                if (!t || (b.tags[p.id] ?? []).includes(t)) return;
                b.set((s) => ({ tags: { ...s.tags, [p.id]: [...(s.tags[p.id] ?? []), t] } }));
                setAdding({ ...adding, [p.id]: "" });
              }}>Add</button>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ---------- Community Margin ---------- */

function Margin() {
  const b = useBench();
  const toggle = (id: string) => b.set((s) => ({ margin: s.margin.includes(id) ? s.margin.filter((x) => x !== id) : s.margin.length >= 3 ? s.margin : [...s.margin, id] }));
  return (
    <Section title="Community Margin" colour={pillarOf("medicine").colour} note={`Choose 2 or 3 shared notes to feature beside this issue’s editorial (with the authors’ permission). ${b.margin.length} chosen.`}>
      <ul className="flex flex-col">
        {SHARED.filter((n) => !b.hidden.includes(n.id)).map((n) => {
          const on = b.margin.includes(n.id), m = MEMBERS.find((x) => x.id === n.by);
          return (
            <li key={n.id} className="border-b border-line">
              <label className="flex cursor-pointer items-start gap-3 py-4">
                <input type="checkbox" className="mt-1.5 h-4 w-4" checked={on} disabled={!on && b.margin.length >= 3} onChange={() => toggle(n.id)} />
                <span>
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: pillarOf(n.pillar).colour }}><PillarGlyph id={n.pillar} />{done(n.format)} · {pillarOf(n.pillar).short}</span>
                  <span className="block font-serif text-lg">{n.title}</span>
                  <span className="text-[13px] text-muted">{m?.name} · {dayMonth(n.date)}</span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      {b.margin.length < 2 && <p className="mt-3 text-[13px] text-sienna">Choose at least 2.</p>}
    </Section>
  );
}

/* ---------- Import lectures into Classes ---------- */

const EMPTY = { link: "", title: "", speaker: "", channel: "", platform: "YouTube", pillar: "body" as PillarId, tag: "", topicId: "", newTopic: "", newTopicLine: "", mins: 45, ev: 3 as Evidence, mechanism: "", prompt: "", passages: "", start: "0:00", end: "3:00" };
const secs = (t: string) => { const [m, s] = t.split(":").map(Number); return (m || 0) * 60 + (s || 0); };

function Imports() {
  const b = useBench();
  const [part, setPart] = useState<"find" | "queue" | "thumbs" | "hand">("find");
  const [openQ, setOpenQ] = useState<string | null>(null);
  const parts: ["find" | "queue" | "thumbs" | "hand", string][] = [["find", "Find lectures"], ["queue", `Queue (${b.queue.length})`], ["thumbs", "Thumbnails"], ...(b.asCurator ? [] : [["hand", "Add by hand"]] as ["hand", string][])];
  return (
    <>
      <div className="mb-6 inline-flex flex-wrap rounded-[2px] border border-line" role="group" aria-label="Lectures">
        {parts.map(([k, l]) => (
          <button key={k} type="button" aria-pressed={part === k} onClick={() => { setPart(k); setOpenQ(null); }}
            className={`min-h-10 px-4 text-[13px] font-medium ${part === k ? "bg-ink text-paper" : "bg-card text-ink hover:bg-hover"}`}>{l}</button>
        ))}
      </div>
      {part === "find" && <Section title="Find lectures" colour={pillarOf("history").colour} note="Search by a person, a topic, or both. Add the good ones to the queue; a curator or the editor then makes each one’s Doorway and the editor publishes it into Classes.">
        <LectureFinder onOpen={(id) => { setOpenQ(id); setPart("queue"); }} /></Section>}
      {part === "queue" && <Section title={openQ ? "Make the Doorway" : "The queue"} colour={pillarOf("frontier").colour} note={openQ ? undefined : "Lectures waiting to become classes. Curators can add and prepare them; only the editor publishes."}>
        <LectureQueue open={openQ} setOpen={setOpenQ} /></Section>}
      {part === "thumbs" && <Section title="Thumbnails" colour={pillarOf("psychology").colour} note="Make a standard thumbnail in the Spine style. Thumbnails for queued lectures are made inside each one’s “Make the Doorway” page and kept with it.">
        <ThumbnailsPanel /></Section>}
      {part === "hand" && <ImportByHand />}
    </>
  );
}

function ImportByHand() {
  const b = useBench();
  const [f, setF] = useState(EMPTY);
  const [msg, setMsg] = useState("");
  const set = (p: Partial<typeof EMPTY>) => setF((x) => ({ ...x, ...p }));
  const add = () => {
    if (!f.title.trim() || !f.speaker.trim() || !f.channel.trim()) return setMsg("Add at least the title, the speaker and the channel it comes from.");
    if (!f.topicId && !f.newTopic.trim()) return setMsg("Choose a topic, or name a new one.");
    if (!f.mechanism.trim() || !f.prompt.trim()) return setMsg("Add the mechanism in brief and an effort prompt.");
    const ds = secs(f.start), de = secs(f.end);
    if (de - ds < 120 || de - ds > 240) return setMsg("The Doorway should be 2 to 4 minutes long.");
    let topicId = f.topicId;
    const topics = [...b.topics];
    if (!topicId) {
      topicId = newId("ct");
      topics.push({ id: topicId, title: f.newTopic.trim(), subtitle: f.newTopicLine.trim(), date: new Date().toISOString().slice(0, 10), owner: "Imported lectures, chosen by the editor" });
    }
    const c: ClassItem = {
      id: newId("imp"), topicId, pillar: f.pillar, tag: f.tag || undefined, title: f.title.trim(), by: f.speaker.trim(), role: "Lecture",
      mins: Math.max(1, f.mins), ev: f.ev, mechanism: f.mechanism.trim(), body: f.link ? [`Watch it where it lives: ${f.link}`] : [], prompt: f.prompt.trim(),
      date: new Date().toISOString().slice(0, 10), credit: { channel: f.channel.trim(), platform: f.platform },
      transcript: f.passages.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { const m = l.match(/^(\d+:\d{2})\s+(.*)$/); return m ? { at: secs(m[1]), text: m[2] } : { at: 0, text: l }; }),
      transcriptKind: "key", doorway: [ds, de],
    };
    b.set((s) => ({ imported: [c, ...s.imported], topics }));
    setF(EMPTY); setMsg(`Added to Classes: “${c.title}”.`);
  };
  return (
    <>
      <Section title="Import a lecture into Classes" colour={pillarOf("history").colour} note="For lectures that live elsewhere (YouTube, Vimeo and so on). They play through their owner’s official player and are always credited. AI suggestions for these fields arrive in build step 7.">
        <div className="grid gap-4 border border-line bg-sheet p-5 md:grid-cols-2">
          <label className={label}>Link to the lecture<input className={input} value={f.link} onChange={(e) => set({ link: e.target.value })} placeholder="https://…" /></label>
          <label className={label}>Title<input className={input} value={f.title} onChange={(e) => set({ title: e.target.value })} /></label>
          <label className={label}>Speaker<input className={input} value={f.speaker} onChange={(e) => set({ speaker: e.target.value })} /></label>
          <div className="grid grid-cols-[1fr_130px] gap-3">
            <label className={label}>Channel or creator<input className={input} value={f.channel} onChange={(e) => set({ channel: e.target.value })} /></label>
            <label className={label}>Platform<select className={input} value={f.platform} onChange={(e) => set({ platform: e.target.value })}><option>YouTube</option><option>Vimeo</option><option>Other</option></select></label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className={label}>Pillar<select className={input} value={f.pillar} onChange={(e) => set({ pillar: e.target.value as PillarId, tag: "" })}>{PILLARS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
            <label className={label}>Tag<select className={input} value={f.tag} onChange={(e) => set({ tag: e.target.value })}><option value="">No tag</option>{(b.tags[f.pillar] ?? []).map((t) => <option key={t}>{t}</option>)}</select></label>
          </div>
          <div className="grid grid-cols-[1fr_110px] gap-3">
            <label className={label}>Topic<select className={input} value={f.topicId} onChange={(e) => set({ topicId: e.target.value })}><option value="">New topic…</option>{b.allTopics.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}</select></label>
            <label className={label}>Length (min)<input type="number" min={1} className={input} value={f.mins} onChange={(e) => set({ mins: num(e.target.value) })} /></label>
          </div>
          {!f.topicId && (
            <div className="grid gap-3 md:col-span-2 md:grid-cols-2">
              <label className={label}>New topic title<input className={input} value={f.newTopic} onChange={(e) => set({ newTopic: e.target.value })} /></label>
              <label className={label}>One line about the topic<input className={input} value={f.newTopicLine} onChange={(e) => set({ newTopicLine: e.target.value })} /></label>
            </div>
          )}
          <div className="grid grid-cols-3 gap-3">
            <label className={label}>Evidence<select className={input} value={f.ev} onChange={(e) => set({ ev: Number(e.target.value) as Evidence })}>{([1, 2, 3, 4, 5] as Evidence[]).map((k) => <option key={k} value={k}>{EVIDENCE[k].k}</option>)}</select></label>
            <label className={label}>Doorway from<input className={input} value={f.start} onChange={(e) => set({ start: e.target.value })} placeholder="12:30" /></label>
            <label className={label}>to<input className={input} value={f.end} onChange={(e) => set({ end: e.target.value })} placeholder="15:30" /></label>
          </div>
          <label className={`${label} md:col-span-2`}>The mechanism, in brief<textarea className={`${input} min-h-20 py-2`} value={f.mechanism} onChange={(e) => set({ mechanism: e.target.value })} /></label>
          <label className={`${label} md:col-span-2`}>Effort prompt<input className={input} value={f.prompt} onChange={(e) => set({ prompt: e.target.value })} /></label>
          <label className={`${label} md:col-span-2`}>Key passages: one per line, starting with the time (for example “12:30 The zebra switches off”). Short quotes and our own summary only.
            <textarea className={`${input} min-h-24 py-2 font-normal`} value={f.passages} onChange={(e) => set({ passages: e.target.value })} /></label>
          <div className="flex flex-wrap items-center gap-4 md:col-span-2">
            <button type="button" className={btn.primary} onClick={add}>Add to Classes</button>
            <span aria-live="polite" className="text-[13px] text-ink2">{msg}</span>
          </div>
        </div>
      </Section>
      <Section title="Imported lectures" colour={pillarOf("frontier").colour}>
        {b.imported.length === 0 && <p className="text-[13px] text-muted">None added here yet. {CLASSES.filter((c) => c.credit).length} sample imported lectures are already in Classes.</p>}
        {b.imported.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-3">
            <span><span className="block font-serif text-lg">{c.title}</span><span className="text-[13px] text-muted">{c.by} · from {c.credit?.channel} on {c.credit?.platform} · {pillarOf(c.pillar).short}</span></span>
            <span className="flex gap-4 text-xs">
              <Link href={`/class/${c.id}`} className="text-green underline underline-offset-4">Open</Link>
              <button type="button" className="text-muted underline underline-offset-4" onClick={() => b.set((s) => ({ imported: s.imported.filter((x) => x.id !== c.id) }))}>Remove</button>
            </span>
          </div>
        ))}
      </Section>
    </>
  );
}

/* ---------- Review of Fellows' first classes ---------- */

function Review() {
  const b = useBench();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const items = b.series.flatMap((s) => s.classes.filter((c) => c.status === "review").map((c) => ({ s, c })));
  const decide = (sid: string, cid: string, ok: boolean) => b.set((x) => ({
    series: x.series.map((s) => (s.id !== sid ? s : { ...s, classes: s.classes.map((c) => (c.id !== cid ? c : ok ? { ...c, status: "published", published: new Date().toISOString().slice(0, 10), note: undefined } : { ...c, status: "returned", note: notes[cid] || "Please take another look." })) })),
  }));
  return (
    <Section title="Fellows’ classes waiting for review" colour={pillarOf("psychology").colour} note={`Each Fellow’s first ${b.reviewDefault} classes come here before going public (the number can be changed for everyone, or per Fellow, under Fellows & Hosts). After that they publish directly.`}>
      {items.length === 0 && <p className="text-[13px] text-muted">Nothing waiting. Classes appear here when a Fellow publishes one of their first classes.</p>}
      {items.map(({ s, c }) => (
        <div key={c.id} className="mb-4 border border-line bg-sheet p-5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: pillarOf(c.pillar).colour }}><PillarGlyph id={c.pillar} />{pillarOf(c.pillar).short}{c.tag ? ` · ${c.tag}` : ""}</div>
          <div className="font-serif text-xl">{c.title}</div>
          <div className="mb-3 text-[13px] text-muted">{YOU.name} · series “{s.title}” · {c.mins} min · {EVIDENCE[c.ev].k} · video: {c.video}</div>
          <p className="mb-2 font-serif"><span className="text-xs font-medium text-muted">Mechanism: </span>{c.mechanism}</p>
          <p className="mb-4 font-serif italic"><span className="text-xs font-medium not-italic text-muted">Prompt: </span>{c.prompt}</p>
          <div className="flex flex-wrap items-end gap-3">
            <button type="button" className={btn.primary} onClick={() => decide(s.id, c.id, true)}>Approve and publish</button>
            <label className={`${label} min-w-64 flex-1`}>Or send it back with a note
              <input className={input} value={notes[c.id] ?? ""} onChange={(e) => setNotes({ ...notes, [c.id]: e.target.value })} placeholder="What needs another look?" /></label>
            <button type="button" className={btn.outline} onClick={() => decide(s.id, c.id, false)}>Send back</button>
          </div>
        </div>
      ))}
    </Section>
  );
}

/* ---------- Fellows & Hosts ---------- */

function Fellows() {
  const b = useBench();
  const people = [
    ...MEMBERS.filter((m) => m.tier !== "Classmate").map((m) => ({ id: m.id, name: m.name, tier: m.tier as string })),
    ...(b.previewFellow || b.series.length ? [{ id: YOU.id, name: YOU.name, tier: b.isHost ? "Host" : "Fellow" }] : []),
  ];
  const capText = (c: number | null) => (c === null ? "no cap" : `${c} hours a month`);
  return (
    <>
      {b.hostCandidate && (
        <Section title="Host candidates" colour={pillarOf("history").colour} note="Raised automatically when a Fellow has at least 2 complete series.">
          <div className="flex flex-wrap items-center justify-between gap-4 border border-line bg-sheet p-5">
            <span><span className="block font-serif text-xl">{YOU.name}</span><span className="text-[13px] text-muted">{b.series.filter((s) => s.complete).length} complete series · would be able to go live in the Classroom</span></span>
            <span className="flex gap-3">
              <button type="button" className={btn.primary} onClick={() => b.set((s) => ({ hosts: { ...s.hosts, approved: [...s.hosts.approved, YOU.id] } }))}>Approve as Host</button>
              <button type="button" className={btn.outline} onClick={() => b.set((s) => ({ hosts: { ...s.hosts, declined: [...s.hosts.declined, YOU.id] } }))}>Decline</button>
            </span>
          </div>
        </Section>
      )}
      <Section title="Defaults for every Fellow and Host" colour={pillarOf("body").colour}>
        <div className="flex flex-wrap items-end gap-5">
          <label className={label}>Classes reviewed before publishing directly
            <input type="number" min={0} className={`${input} w-32`} value={b.reviewDefault} onChange={(e) => b.set(() => ({ reviewDefault: num(e.target.value, 0) }))} /></label>
          <label className={label}>Video hosting cap (hours a month)
            <input type="number" min={1} className={`${input} w-32`} disabled={b.capDefault === null} value={b.capDefault ?? ""} onChange={(e) => b.set(() => ({ capDefault: num(e.target.value) }))} /></label>
          <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" checked={b.capDefault === null} onChange={(e) => b.set(() => ({ capDefault: e.target.checked ? null : 10 }))} /> No cap</label>
        </div>
      </Section>
      <Section title="Fellows and Hosts" colour={pillarOf("medicine").colour} note="Change the review count or the hosting cap for one person. Leave blank to use the default.">
        {people.map((p) => {
          const rv = b.reviewOverride[p.id], cap = p.id in b.capOverride ? b.capOverride[p.id] : undefined;
          return (
            <div key={p.id} className="grid items-end gap-4 border-b border-line py-4 md:grid-cols-[minmax(0,1fr)_170px_210px]">
              <span><span className="block font-serif text-lg">{p.name}</span><span className="text-[13px] text-muted">{p.tier} · reviews {b.reviewCountOf(p.id)} · cap {capText(b.capOf(p.id))}</span></span>
              <label className={label}>Review count
                <input type="number" min={0} className={input} placeholder={`Default (${b.reviewDefault})`} value={rv ?? ""}
                  onChange={(e) => b.set((s) => { const o = { ...s.reviewOverride }; if (e.target.value === "") delete o[p.id]; else o[p.id] = num(e.target.value, 0); return { reviewOverride: o }; })} /></label>
              <label className={label}>Hosting cap
                <select className={input} value={cap === undefined ? "default" : cap === null ? "none" : String(cap)}
                  onChange={(e) => b.set((s) => { const o = { ...s.capOverride }; const v = e.target.value; if (v === "default") delete o[p.id]; else o[p.id] = v === "none" ? null : Number(v); return { capOverride: o }; })}>
                  <option value="default">Default ({capText(b.capDefault)})</option>
                  {[5, 10, 20, 40].map((h) => <option key={h} value={h}>{h} hours a month</option>)}
                  <option value="none">No cap</option>
                </select></label>
            </div>
          );
        })}
      </Section>
    </>
  );
}

/* ---------- Moderation ---------- */

function Moderation() {
  const b = useBench();
  const { flagged, reports } = useStudio();
  const waiting = flagged.filter((id) => !b.hidden.includes(id) && !b.kept.includes(id));
  const row = (id: string, actions: React.ReactNode) => {
    const n = SHARED.find((x) => x.id === id);
    if (!n) return null;
    const m = MEMBERS.find((x) => x.id === n.by);
    return (
      <div key={id} className="flex flex-wrap items-start justify-between gap-4 border-b border-line py-4">
        <span className="max-w-2xl"><span className="block font-serif text-lg">{n.title}</span><span className="text-[13px] text-muted">{done(n.format)} by {m?.name}{reports[id] ? ` · reported: ${reports[id].reason}` : ""}</span>
          <span className="mt-1 block font-serif text-[15px] text-ink2">{n.body.slice(0, 220)}{n.body.length > 220 ? "…" : ""}</span></span>
        <span className="flex gap-3">{actions}</span>
      </div>
    );
  };
  return (
    <>
      <Section title="Flagged shared notes" colour={pillarOf("history").colour} note="Notes members flagged in The Commons. Hiding removes a note from The Commons and the Community Margin; it isn’t deleted. Letters arrive in build step 3.">
        {waiting.length === 0 && <p className="text-[13px] text-muted">Nothing flagged. (Try “Flag this note” in The Commons in this browser.)</p>}
        {waiting.map((id) => row(id, <>
          <button type="button" className={btn.outline} onClick={() => b.set((s) => ({ hidden: [...s.hidden, id], margin: s.margin.filter((x) => x !== id) }))}>Hide from The Commons</button>
          <button type="button" className={btn.primary} onClick={() => b.set((s) => ({ kept: [...s.kept, id] }))}>Keep it</button>
        </>))}
      </Section>
      {b.hidden.length > 0 && (
        <Section title="Hidden" colour={pillarOf("medicine").colour}>
          {b.hidden.map((id) => row(id, <button type="button" className={btn.outline} onClick={() => b.set((s) => ({ hidden: s.hidden.filter((x) => x !== id) }))}>Restore</button>))}
        </Section>
      )}
    </>
  );
}

/* ---------- Settings ---------- */

function Reveal() {
  const b = useBench();
  const r = b.reveal;
  const set = (p: Partial<typeof r>) => b.set((s) => ({ reveal: { ...s.reveal, ...p } }));
  return (
    <Section title="Logo reveal" colour={pillarOf("body").colour} note="Plays in our player before every video. The full reveal, with its sound, comes before full lectures and classes. Before Doorways there is a quick silent one instead (below). Viewers can always skip it, and in Quiet mode it plays without sound. It never plays by itself: only after someone presses play.">
      <div className="mb-6 flex flex-wrap gap-x-8 gap-y-3 text-[15px]">
        <label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={r.on} onChange={(e) => set({ on: e.target.checked })} className="h-5 w-5 accent-[#1B4332]" />Play before full lectures and classes</label>
        <label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={r.doorways} onChange={(e) => set({ doorways: e.target.checked })} className="h-5 w-5 accent-[#1B4332]" />Quick version before Doorways</label>
        <label className="flex min-h-11 items-center gap-3">Volume<input type="range" min={0} max={1} step={0.05} value={r.volume} onChange={(e) => set({ volume: Number(e.target.value) })} className="accent-[#1B4332]" /><span className="w-10 text-sm tabular-nums text-muted">{Math.round(r.volume * 100)}%</span></label>
      </div>
      <p className="mb-3 text-[13px] text-muted">Press play on each to hear it (turn your sound up), then choose one.</p>
      <div className="grid gap-5 md:grid-cols-2">
        {REVEAL_SOUNDS.map((x) => (
          <div key={x.id} className={`flex flex-col gap-3 border p-4 ${r.sound === x.id ? "border-green bg-[#EEF3EC]" : "border-line bg-sheet"}`}>
            <video src={revealFile(x.id, false)} poster="/brand/reveal/poster.jpg" controls preload="metadata" playsInline className="aspect-video w-full bg-paper" aria-label={`Logo reveal with sound ${x.id}: ${x.name}`} />
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-[1_1_220px]"><div className="font-serif text-lg">{x.id}: {x.name}</div><p className="text-[13px] text-ink2">{x.what}</p></div>
              {r.sound === x.id ? <span className="text-sm font-medium text-green">✓ In use</span>
                : <button type="button" className={btn.outline} onClick={() => set({ sound: x.id })}>Use this one</button>}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8 grid items-center gap-4 border border-line bg-sheet p-4 md:grid-cols-[320px_minmax(0,1fr)]">
        <video src={revealFile(r.sound, true)} controls muted preload="metadata" playsInline poster="/brand/reveal/poster.jpg" className="aspect-video w-full bg-paper" aria-label="The quick logo before Doorways" />
        <div><div className="font-serif text-lg">Before Doorways: the quick one</div><p className="text-[13px] text-ink2">Under two seconds and silent: the logo fades in with its name. The same whichever sound is chosen above.</p></div>
      </div>
    </Section>
  );
}

function Settings() {
  const b = useBench();
  return (
    <>
    <Section title="Settings" colour={pillarOf("frontier").colour}>
      <div className="flex flex-col gap-6">
        <div>
          <div className="mb-2 text-sm font-medium">Editor approvals needed before publishing</div>
          <div className="flex gap-2">{([1, 2] as const).map((n) => <button key={n} type="button" className={chipClass(b.approvals === n)} aria-pressed={b.approvals === n} onClick={() => b.set(() => ({ approvals: n }))}>{n}</button>)}</div>
        </div>
        <div>
          <div className="mb-2 text-sm font-medium">AI suggestions (build step 7)</div>
          <div className="flex gap-2">
            <button type="button" className={chipClass(b.aiService === "gemini-free")} aria-pressed={b.aiService === "gemini-free"} onClick={() => b.set(() => ({ aiService: "gemini-free" }))}>Gemini, free tier</button>
            <button type="button" className={chipClass(b.aiService === "off")} aria-pressed={b.aiService === "off"} onClick={() => b.set(() => ({ aiService: "off" }))}>Off</button>
          </div>
          <p className="mt-2 text-xs text-muted">Spending cap: £0. Members’ private notes are never sent to a free AI service.</p>
        </div>
        <div>
          <button type="button" className={btn.outline} onClick={() => { if (window.confirm("Reset everything on the Bench in this browser to the sample start?")) b.reset(); }}>Reset the Bench preview</button>
        </div>
      </div>
    </Section>
    <Section title="Universities only: the channels" colour={pillarOf("history").colour} note="When “Universities only” is ticked in Lectures → Find lectures, YouTube results come only from these channels. One name per line, as the channel is named on YouTube.">
      <textarea className={`${input} min-h-56 w-full max-w-xl py-2 font-normal`} aria-label="University and lecture channels, one per line"
        value={b.uniChannels.join("\n")} onChange={(e) => b.set(() => ({ uniChannels: e.target.value.split("\n").map((x) => x.trimStart()).slice(0, 80) }))} />
      <p className="mt-2 text-xs text-muted">{b.uniChannels.filter((x) => x.trim()).length} channels. <button type="button" className="underline underline-offset-4" onClick={() => b.set(() => ({ uniChannels: UNIVERSITY_CHANNELS }))}>Back to the starting list</button></p>
    </Section>
    </>
  );
}


/* ---------- Suggest works (curators) ---------- */

function Suggest() {
  const b = useBench();
  const blank = { title: "", link: "", pillar: (b.curatorPillars[0] ?? "body") as PillarId, ev: 3 as Evidence, why: "" };
  const [f, setF] = useState(blank);
  const [done, setDone] = useState("");
  const ok = f.title.trim() && f.why.trim().split(/\s+/).length >= 10;
  const mine = b.suggestions;
  return (
    <Section title="Suggest a work" colour={pillarOf(f.pillar).colour} note="A lecture, paper, book chapter or essay that would earn its place in a future editorial. Say what it shows and how sure we can be. The editor reads every suggestion.">
      <div className="grid max-w-3xl gap-4 border border-line bg-sheet p-4 sm:grid-cols-2">
        <label className={`${label} sm:col-span-2`}>Title and author<input className={input} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
        <label className={`${label} sm:col-span-2`}>Link (if it’s online)<input className={input} value={f.link} placeholder="https://" onChange={(e) => setF({ ...f, link: e.target.value })} /></label>
        <label className={label}>Pillar<select className={input} value={f.pillar} onChange={(e) => setF({ ...f, pillar: e.target.value as PillarId })}>{PILLARS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        <label className={label}>How sure can we be?<select className={input} value={f.ev} onChange={(e) => setF({ ...f, ev: Number(e.target.value) as Evidence })}>{([1, 2, 3, 4, 5] as Evidence[]).map((k) => <option key={k} value={k}>{EVIDENCE[k].k}</option>)}</select></label>
        <label className={`${label} sm:col-span-2`}>Why it belongs here (at least 10 words)<textarea className={`${input} min-h-24 py-2`} value={f.why} onChange={(e) => setF({ ...f, why: e.target.value })} /></label>
        <div className="flex items-center gap-3 sm:col-span-2">
          <button type="button" className={btn.primary} disabled={!ok} onClick={() => {
            b.set((s) => ({ suggestions: [{ id: newId("sg"), ...f, title: f.title.trim(), why: f.why.trim(), by: "You (preview curator)", date: new Date().toISOString().slice(0, 10), status: "new" }, ...s.suggestions] }));
            setF(blank); setDone("Sent to the editor.");
          }}>Send to the editor</button>
          {done && <span className="text-sm text-green" role="status">{done}</span>}
        </div>
      </div>
      {mine.length > 0 && (
        <div className="mt-6 max-w-3xl">
          <Kicker className="mb-2">Your suggestions</Kicker>
          {mine.map((x) => <div key={x.id} className="flex flex-wrap justify-between gap-2 border-b border-line py-2.5 text-sm"><span className="font-serif text-base">{x.title}</span><span className="text-muted">{x.status === "new" ? "With the editor" : x.status === "accepted" ? "Accepted" : "Set aside"}</span></div>)}
        </div>
      )}
    </Section>
  );
}

/** For the editor, on the Editorials tab: curators' suggestions to accept or set aside. */
function Suggestions() {
  const b = useBench();
  const open = b.suggestions.filter((x) => x.status === "new");
  if (!b.suggestions.length) return null;
  const mark = (id: string, status: "accepted" | "aside") => b.set((s) => ({ suggestions: s.suggestions.map((x) => (x.id === id ? { ...x, status } : x)) }));
  return (
    <Section title="Suggestions from curators" colour={pillarOf("medicine").colour} note={`${open.length} waiting. Accepting keeps it on your list for a future editorial; nothing is published.`}>
      {b.suggestions.map((x) => (
        <div key={x.id} className="grid gap-2 border-b border-line py-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
          <div>
            <div className="flex items-center gap-2 font-serif text-lg"><PillarGlyph id={x.pillar} />{x.title}</div>
            <div className="text-[13px] text-muted">{x.by} · {EVIDENCE[x.ev].k}{x.link ? <> · <a href={x.link} className="underline underline-offset-4" target="_blank" rel="noreferrer">link</a></> : null}</div>
            <p className="mt-1 max-w-2xl text-[15px] text-ink2">{x.why}</p>
          </div>
          {x.status === "new" ? (
            <div className="flex gap-2"><button type="button" className={btn.primary} onClick={() => mark(x.id, "accepted")}>Accept</button><button type="button" className={btn.outline} onClick={() => mark(x.id, "aside")}>Set aside</button></div>
          ) : <span className="text-sm text-muted">{x.status === "accepted" ? "Accepted" : "Set aside"}</span>}
        </div>
      ))}
    </Section>
  );
}

/* ---------- Health check (owner, 4 Dec 2026) ---------- */

type Issue = { where: string; what: string; href?: string };

/** Everything in the library that needs a look: missing prompts, mechanisms or evidence, works without a video or a
 *  reading, Doorways the wrong length, broken links between things, and (on request) video links that no longer work. */
function Health() {
  const b = useBench();
  const [links, setLinks] = useState<{ url: string; ok: boolean; why?: string; title: string }[] | null>(null);
  const [checking, setChecking] = useState(false);
  const groups: [string, Issue[]][] = [];
  const add = (g: string, i: Issue) => { const x = groups.find(([k]) => k === g); if (x) x[1].push(i); else groups.push([g, [i]]); };
  Object.values(WORKS).forEach((w) => {
    if (!w.prompt?.trim()) add("Works missing a prompt", { where: w.title, what: "No effort prompt to write about afterwards.", href: `/work/${w.id}` });
    if (!w.mechanism?.trim()) add("Works missing the mechanism", { where: w.title, what: "No “mechanism, in brief”.", href: `/work/${w.id}` });
    if (!EVIDENCE[w.ev]) add("Works without an evidence level", { where: w.title, what: "No evidence level set.", href: `/work/${w.id}` });
    if (!w.video && !w.body?.length && !w.frontier) add("Works with nothing to watch or read", { where: w.title, what: "Neither a video nor a reading.", href: `/work/${w.id}` });
    if (w.video && (w.video.doorway[1] - w.video.doorway[0] < 120 || w.video.doorway[1] - w.video.doorway[0] > 240)) add("Doorways the wrong length", { where: w.title, what: "The Doorway should be 2 to 4 minutes.", href: `/work/${w.id}` });
    if (w.pairing && !WORKS[w.pairing.id]) add("Broken links between things", { where: w.title, what: `Paired with “${w.pairing.id}”, which doesn’t exist.`, href: `/work/${w.id}` });
  });
  b.allClasses.filter((c) => !c.comingSoon).forEach((c) => {
    if (!c.prompt?.trim()) add("Classes missing a prompt", { where: c.title, what: "No effort prompt.", href: `/class/${c.id}` });
    if (!c.mechanism?.trim()) add("Classes missing the mechanism", { where: c.title, what: "No “mechanism, in brief”.", href: `/class/${c.id}` });
    if (c.credit && !c.thumb) add("Imported classes without a thumbnail", { where: c.title, what: "Make one in Lectures → Thumbnails.", href: `/class/${c.id}` });
  });
  EDITORIALS.forEach((e) => e.chapters.forEach((ch) => ch.works.forEach((id) => { if (!WORKS[id]) add("Broken links between things", { where: `Issue ${e.issue}, chapter ${ch.n}`, what: `Lists “${id}”, which doesn’t exist.` }); })));
  CONCEPTS.forEach((c) => [...c.works, ...c.classes].forEach((id) => { if (!WORKS[id] && !CLASSES.some((x) => x.id === id)) add("Broken links between things", { where: `Concept thread: ${c.name}`, what: `Lists “${id}”, which doesn’t exist.`, href: `/concepts/${c.id}` }); }));
  b.queue.forEach((q) => {
    const sum = q.pieces.reduce((n, p) => n + (p.end - p.start), 0);
    if (!q.pieces.length) add("Queued lectures not ready", { where: q.title, what: "No Doorway yet." });
    else if (sum < 120 || sum > 240) add("Queued lectures not ready", { where: q.title, what: "Doorway isn’t 2 to 4 minutes yet." });
    if (!q.topicId || !q.prompt.trim() || !q.mechanism.trim()) add("Queued lectures not ready", { where: q.title, what: "Topic, prompt or mechanism still to add." });
  });
  const linkList = [
    ...b.queue.map((q) => ({ title: q.title, url: q.videoId.startsWith("yt-") ? `https://www.youtube.com/watch?v=${q.videoId.slice(3)}` : q.media?.file ?? q.media?.page ?? "" })),
    ...b.imported.filter((c) => c.body[0]?.startsWith("Watch it where it lives: ")).map((c) => ({ title: c.title, url: c.body[0].replace("Watch it where it lives: ", "") })),
  ].filter((x) => /^https?:/.test(x.url));
  const runLinks = async () => {
    setChecking(true);
    try {
      const r = await fetch("/api/linkcheck", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ urls: linkList.map((x) => x.url) }) });
      const j = await r.json() as { results: { url: string; ok: boolean; why?: string }[] };
      setLinks(j.results.map((x) => ({ ...x, title: linkList.find((l) => l.url === x.url)?.title ?? x.url })));
    } catch { setLinks([]); }
    setChecking(false);
  };
  const total = groups.reduce((n, [, l]) => n + l.length, 0);
  return (
    <Section title="Health check" colour={pillarOf("medicine").colour} note="What in the library needs a look. Nothing here is hidden from members by itself; it’s a list for the editor.">
      <p className="mb-6 font-serif text-xl">{total ? `${total} ${total === 1 ? "thing" : "things"} to look at.` : "All clear: nothing missing in the library."}</p>
      {groups.map(([g, list]) => (
        <div key={g} className="mb-6">
          <Kicker className="mb-1">{g} · {list.length}</Kicker>
          {list.map((i, k) => (
            <div key={k} className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line py-2.5 text-sm">
              <span><span className="font-medium">{i.where}</span> <span className="text-ink2">· {i.what}</span></span>
              {i.href && <Link href={i.href} className="text-[13px] text-green underline underline-offset-4">Open</Link>}
            </div>
          ))}
        </div>
      ))}
      <div className="mt-8 border border-line bg-sheet p-5">
        <h3 className="mb-1 font-serif text-xl font-normal">Video links</h3>
        <p className="mb-3 text-[13px] text-muted">Checks that each queued and imported lecture still plays: YouTube through its public check (no key, no daily allowance), others with a light request. {linkList.length} {linkList.length === 1 ? "link" : "links"} to check.</p>
        <button type="button" className={btn.outline} disabled={checking || !linkList.length} onClick={runLinks}>{checking ? "Checking…" : "Check the links"}</button>
        {links && (links.length === 0 ? <p className="mt-3 text-sm text-muted">Nothing could be checked.</p> : (
          <ul className="mt-4">{links.map((l) => (
            <li key={l.url} className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line py-2 text-sm">
              <span className="min-w-0 truncate">{l.title}</span>
              <span className={l.ok ? "text-green" : "text-sienna"}>{l.ok ? "✓ Plays" : `✕ ${l.why}`}</span>
            </li>
          ))}</ul>
        ))}
      </div>
    </Section>
  );
}

/* ---------- Frame labels (owner, 4 Dec 2026) ---------- */
function Frames() {
  const b = useBench();
  const rows = [...Object.values(WORKS).map((w) => ({ id: w.id, title: w.title, by: w.by, pillar: w.pillar, kind: "Work" })),
    ...b.allClasses.map((c) => ({ id: c.id, title: c.title, by: c.by, pillar: c.pillar, kind: "Lecture" }))];
  const setFrame = (id: string, f: FrameId) => b.set((s) => { const frames = { ...s.frames }; if (f === defaultFrame(id)) delete frames[id]; else frames[id] = f; return { frames }; });
  return (
    <Section title="Frame labels" colour={pillarOf("philosophy").colour} note="Every work and lecture shows the frame it was made in, so readers know how it was meant to be taken. Each starts with a suggested label; change any that are wrong. Dressing one frame up as another is counterfeit.">
      <p className="mb-4 text-[13px] text-ink2"><Link href="/reading#frames" className="text-green underline underline-offset-4">What each frame means →</Link></p>
      <ul className="flex flex-col border border-line" data-testid="bench-frames">
        {rows.map((r) => { const f = b.frameFor(r.id); const changed = f !== defaultFrame(r.id); return (
          <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-2.5 last:border-b-0">
            <span className="flex min-w-0 flex-1 basis-60 flex-col"><span className="truncate text-[15px]"><PillarGlyph id={r.pillar} /> {r.title}</span><span className="text-xs text-muted">{r.kind} · {r.by}{changed ? " · changed by you" : ""}</span></span>
            <select className={input} value={f} onChange={(e) => setFrame(r.id, e.target.value as FrameId)} aria-label={`Frame for “${r.title}”`} data-testid={`frame-select-${r.id}`}>
              {FRAMES.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </li>
        ); })}
      </ul>
    </Section>
  );
}

"use client";
// The owner's Frame Lab and Sorting Room tools on the Curator's Bench (docs/frame-lab/PLAN.md §3–4), from the owner's
// Claude Design canvas (4 Dec 2026). Preview: sample data, and nothing done here is kept yet.
import { useState } from "react";
import Link from "next/link";
import { CLIPS, PASS_PCT, topTwo, type Clip } from "@/lib/lab";
import { AGREE, AGREE_WITH_ALL, DRIFT, GOLD_TALLY, GROUPS, LIBRARY, NAMES, QUALITY, SPLITS, TYPED, WANTS_BY_FRAME, mixOf } from "@/lib/lab-bench";
import { FRAMES, type FrameId } from "@/lib/reading";
import { btn } from "@/components/ui";

const TABS = [["library", "Clip library"], ["results", "Results"], ["typed", "Typed answers"], ["decide", "Decide frames"], ["gold", "Gold set"], ["ruling", "Case book"], ["drift", "Drift checks"]] as const;
type Tab = (typeof TABS)[number][0];
const name = (f: FrameId) => FRAMES.find((x) => x.id === f)!.name;
const field = "min-h-11 w-full border border-line bg-card px-3 text-[15px] text-ink";
const lab = "flex flex-col gap-1 text-[13px] font-medium text-ink";
const panel = "min-w-0 border border-line bg-card p-5";
const Sample = () => <span className="border border-line px-2 py-0.5 font-mono text-[11px] tracking-[0.1em] text-muted">SAMPLE DATA</span>;
const H = ({ title, line }: { title: string; line: string }) => (
  <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="font-serif text-[32px] font-normal leading-tight text-ink">{title}</h2><p className="mt-1 text-[15px] text-ink2">{line}</p></div><Sample /></div>
);
function Bar({ pct, ok, mark = 70 }: { pct: number; ok: boolean; mark?: number }) {
  return <span className="relative block h-4 bg-line"><span className="block h-4" style={{ width: `${pct}%`, background: ok ? "#1B4332" : "#8FB39C" }} /><span aria-hidden="true" className="absolute inset-y-[-3px] w-px bg-ink" style={{ left: `${mark}%` }} /></span>;
}

export default function BenchLab() {
  const [tab, setTab] = useState<Tab>("results");
  return (
    <main className="mx-auto max-w-[1240px] px-4 py-8 sm:px-8">
      <div className="flex flex-wrap items-center gap-x-3 text-[13px] text-muted"><span className="font-semibold tracking-[0.2em] text-ink">BEST IN CLASS</span>· <Link href="/bench" className="underline">Curator&apos;s Bench</Link> · Frame Lab and Sorting Room</div>
      <nav aria-label="Frame Lab tools" className="mt-4 flex gap-1 overflow-x-auto border-b border-line" role="tablist">
        {TABS.map(([k, w]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} data-testid={`bl-tab-${k}`}
          className={`min-h-11 shrink-0 border-b-2 px-3 text-[14px] font-medium ${tab === k ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}>{w}</button>)}
      </nav>
      <p className="mt-4 border border-line bg-hover px-3 py-2 text-[13px] text-ink2"><strong className="font-medium text-ink">Preview.</strong> These figures are made up, and nothing you do here is kept yet. They fill in once the Frame Lab saves real sorts.</p>
      <div className="mt-6" data-testid={`bl-${tab}`}>
        {tab === "library" && <Library />}{tab === "results" && <Results go={setTab} />}{tab === "typed" && <Typed />}
        {tab === "decide" && <Decide />}{tab === "gold" && <Gold go={setTab} />}{tab === "ruling" && <Ruling />}{tab === "drift" && <Drift />}
      </div>
    </main>
  );
}

function Library() {
  const [kind, setKind] = useState<"YouTube" | "Written post">("YouTube");
  const [rows, setRows] = useState(LIBRARY);
  const [f, setF] = useState({ link: "", start: "", end: "", topic: "", intent: "", note: "", title: "" });
  const add = () => { setRows((r) => [{ name: f.title || f.link || "New clip", kind, topic: f.topic || "—", range: kind === "YouTube" ? `${f.start || "0:00"}–${f.end || "?"}` : "—", sorts: 0 }, ...r]); setF({ link: "", start: "", end: "", topic: "", intent: "", note: "", title: "" }); };
  return (
    <div className="flex flex-col gap-6">
      <H title="Clip library" line={`${rows.length} clips. The aim is 60 to 100, each sorted by about 20 people.`} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className={`${panel} flex flex-col gap-3`}>
          <h3 className="font-serif text-[22px] text-ink">Add a clip</h3>
          <div className="grid grid-cols-2 gap-2">{(["YouTube", "Written post"] as const).map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className="min-h-11 border border-line text-[14px] aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper">{k === "YouTube" ? "YouTube clip" : k}</button>)}</div>
          {kind === "YouTube" ? <>
            <label className={lab}>YouTube link<input value={f.link} onChange={(e) => setF({ ...f, link: e.target.value })} placeholder="https://www.youtube.com/watch?v=…" className={field} data-testid="bl-link" /></label>
            <div className="grid grid-cols-2 gap-2"><label className={lab}>Start<input value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} placeholder="0:00" className={field} /></label><label className={lab}>End<input value={f.end} onChange={(e) => setF({ ...f, end: e.target.value })} placeholder="0:45" className={field} /></label></div>
          </> : <label className={lab}>Title<input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className={field} /></label>}
          <label className={lab}>Topic<input value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })} placeholder="Music, comedy, news, food, DIY, sport…" className={field} /></label>
          <label className={lab}>The maker&apos;s own intent, when known<input value={f.intent} onChange={(e) => setF({ ...f, intent: e.target.value })} className={field} /></label>
          <label className={lab}>Note<input value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} className={field} /></label>
          {kind === "YouTube" && <p className="text-[12px] text-muted">Shown through YouTube&apos;s own player. Nothing is downloaded or copied.</p>}
          <button type="button" onClick={add} className={btn.primary} data-testid="bl-add">Add to the library</button>
        </div>
        <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-[14px]">
          <thead><tr className="border-b border-ink text-[12px] uppercase tracking-[0.1em] text-muted"><th className="py-2 font-medium">Clip</th><th className="font-medium">Kind</th><th className="font-medium">Topic</th><th className="font-medium">Start–end</th><th className="font-medium">Sorted by</th></tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i} className="border-b border-line"><td className="py-3 pr-3 text-ink">{r.name}</td><td className="pr-3 text-ink2">{r.kind}</td><td className="pr-3 text-ink2">{r.topic}</td><td className="pr-3 tabular-nums text-ink2">{r.range}</td>
            <td className="w-40"><span className="flex items-center gap-2"><span className="h-2 flex-1 bg-line"><span className="block h-2 bg-green" style={{ width: `${Math.min(100, r.sorts * 5)}%` }} /></span><span className="tabular-nums text-ink2">{r.sorts} of 20</span></span></td></tr>)}</tbody>
        </table></div>
      </div>
    </div>
  );
}

function Results({ go }: { go: (t: Tab) => void }) {
  const [withAll, setWithAll] = useState(false);
  const agree = withAll ? AGREE_WITH_ALL : AGREE;
  const set = QUALITY.set.reduce((s, x) => s + x.n, 0);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="font-serif text-[32px] font-normal text-ink">What the sorting shows</h2><p className="mt-1 text-[15px] text-ink2">Totals only. Nobody&apos;s name, and never who sorted what.</p></div>
        <div className="flex items-center gap-3"><Sample /><button type="button" className={btn.outline} data-testid="bl-download">Download everything (no names)</button></div>
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className={panel} data-testid="bl-agree">
          <h3 className="font-serif text-[22px] text-ink">Agreement per frame</h3>
          <p className="mt-1 text-[14px] text-ink2">People agree on Advert {agree.advert}% of the time; on Satire {agree.satire}%.</p>
          <ul className="mt-4 flex flex-col gap-2">{FRAMES.map((f) => <li key={f.id} className="grid grid-cols-[6.5rem_minmax(0,1fr)_3rem] items-center gap-3 text-[14px]"><span className="text-ink">{f.name}</span><Bar pct={agree[f.id]} ok={agree[f.id] >= 70} /><span className="text-right tabular-nums text-ink">{agree[f.id]}%</span></li>)}</ul>
          <p className="mt-3 text-[12px] text-muted">The line marks 70%, the aim for a frame to earn its place. Paler bars fall short. {withAll ? "Includes" : "Leaves out"} the sorts set aside below.</p>
        </section>
        <section className={panel}>
          <h3 className="font-serif text-[22px] text-ink">The mix-up grid</h3>
          <p className="mt-1 text-[14px] text-ink2">Satire and Opinion: mixed up 40% of the time.</p>
          <div className="mt-4 overflow-x-auto"><table className="text-center text-[12px] tabular-nums">
            <thead><tr><th />{FRAMES.map((f) => <th key={f.id} className="px-1 pb-1 font-medium text-muted" title={f.name}>{f.name.slice(0, 3)}</th>)}</tr></thead>
            <tbody>{FRAMES.map((a) => <tr key={a.id}><th className="pr-2 text-left font-medium text-ink">{a.name}</th>{FRAMES.map((b) => { const v = mixOf(a.id, b.id); const same = a.id === b.id;
              return <td key={b.id} className="h-8 w-9 border border-paper" style={{ background: same ? "transparent" : v >= 25 ? "#1B4332" : v >= 10 ? "#B9D3C2" : "#ECEAE4", color: v >= 25 && !same ? "#F8F7F4" : "#18181B" }}>{same ? "" : `${v}%`}</td>; })}</tr>)}</tbody>
          </table></div>
        </section>
        <section className={panel} data-testid="bl-wants">
          <h3 className="font-serif text-[22px] text-ink">&ldquo;What it wants&rdquo; against the frames</h3>
          <p className="mt-1 text-[14px] text-ink2">Advert is nearly all &ldquo;buy&rdquo; and &ldquo;paid&rdquo;. Satire and Opinion part on &ldquo;laugh&rdquo; against &ldquo;think&rdquo;.</p>
          <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[440px] text-left text-[13px]">
            <thead><tr className="border-b border-ink text-muted"><th className="py-2 font-medium">Frame</th><th className="font-medium">It wants me to…</th><th className="font-medium">Claiming to be true?</th><th className="font-medium">Did someone pay?</th></tr></thead>
            <tbody>{FRAMES.map((f) => <tr key={f.id} className="border-b border-line"><td className="py-2 text-ink">{f.name}</td>{WANTS_BY_FRAME[f.id].map((x, i) => <td key={i} className="text-ink2">{x}</td>)}</tr>)}</tbody>
          </table></div>
          <p className="mt-2 text-[12px] text-muted">The most common answer to each question. If each frame has its own pattern, the frames are built from these few questions.</p>
        </section>
        <section className={panel} data-testid="bl-quality">
          <h3 className="font-serif text-[22px] text-ink">Answer quality</h3>
          <p className="mt-1 text-[14px] text-ink2">{set} of {QUALITY.total.toLocaleString("en-GB")} sorts were set aside.</p>
          <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="Show results">
            <button type="button" aria-pressed={withAll} onClick={() => setWithAll(true)} className="min-h-11 border border-line text-[14px] aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper" data-testid="bl-with">With them</button>
            <button type="button" aria-pressed={!withAll} onClick={() => setWithAll(false)} className="min-h-11 border border-line text-[14px] aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper" data-testid="bl-without">Without them</button>
          </div>
          <ul className="mt-3">{QUALITY.set.map((q) => <li key={q.why} className="flex justify-between border-b border-line py-2 text-[14px]"><span className="text-ink">{q.why}</span><span className="tabular-nums text-ink2">{q.n}</span></li>)}</ul>
          <p className="mt-2 text-[12px] text-muted">Totals only, never names. With them put back in, no frame&apos;s agreement moves by more than 2 points.</p>
        </section>
        <section className={panel}>
          <h3 className="font-serif text-[22px] text-ink">&ldquo;None of these fit&rdquo;</h3>
          <p className="mt-1 text-[14px] text-ink2">The names people typed, grouped and counted (only the ones you chose to show).</p>
          <ul className="mt-3">{NAMES.map((n) => <li key={n.name} className="flex justify-between gap-3 border-b border-line py-2 text-[14px]"><span><span className="text-ink">{n.name}</span> <span className="text-muted">· also {n.also}</span></span><span className="tabular-nums">{n.n}</span></li>)}</ul>
        </section>
        <section className={panel}>
          <h3 className="font-serif text-[22px] text-ink">Natural groups</h3>
          <p className="mt-1 text-[14px] text-ink2">From &ldquo;same kind or different?&rdquo; and the pile names, before anyone saw our frames.</p>
          <ul className="mt-3">{GROUPS.map((g) => <li key={g.name} className="flex justify-between gap-3 border-b border-line py-2 text-[14px]"><span className="text-ink">{g.name}</span><span className="text-ink2">{g.match}</span></li>)}</ul>
        </section>
        <section className={`${panel} lg:col-span-2`}>
          <h3 className="font-serif text-[22px] text-ink">Clips that split people</h3>
          <p className="mt-1 text-[14px] text-ink2">The best ones for the case book.</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-3">{SPLITS.map((s) => <li key={s.name}><button type="button" onClick={() => go("ruling")} className="flex min-h-11 w-full flex-col items-start border border-line p-3 text-left hover:border-ink"><span className="text-ink">{s.name}</span><span className="text-[13px] text-ink2">{s.split}</span></button></li>)}</ul>
        </section>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 bg-green p-6 text-paper">
        <div><h3 className="font-serif text-[24px]">Ready to lock frames version 1?</h3><p className="mt-1 max-w-2xl text-[14px] text-green-pale">Merge or redefine the frames that keep getting mixed up, add any that are missing, and record why. The Sorting Room opens on the result.</p></div>
        <button type="button" onClick={() => go("decide")} className="min-h-11 bg-[#D9F26B] px-5 text-[15px] font-semibold text-ink" data-testid="bl-to-decide">Decide the frames</button>
      </div>
    </div>
  );
}

function Typed() {
  const [show, setShow] = useState<"all" | "None of these fit" | "Why?">("all");
  const [done, setDone] = useState<Record<number, string>>({});
  const list = TYPED.map((t, i) => ({ ...t, i })).filter((t) => show === "all" || t.kind === show);
  const waiting = TYPED.length - Object.keys(done).length;
  return (
    <div className="flex flex-col gap-5">
      <H title="Typed answers to read" line={`${waiting} waiting. Nothing a member typed is shown anywhere until you say so.`} />
      <div className="flex flex-wrap gap-2">{([["all", `All · ${TYPED.length}`], ["None of these fit", `“None of these fit” names · ${TYPED.filter((t) => t.kind !== "Why?").length}`], ["Why?", `“Why?” notes · ${TYPED.filter((t) => t.kind === "Why?").length}`]] as const).map(([k, w]) =>
        <button key={k} type="button" aria-pressed={show === k} onClick={() => setShow(k)} className="min-h-11 rounded-full border border-line px-4 text-[14px] aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper">{w}</button>)}</div>
      <ul className="flex flex-col gap-2">{list.map((t) => (
        <li key={t.i} className="flex flex-wrap items-center justify-between gap-3 border border-line bg-card p-4" data-testid={`bl-typed-${t.i}`}>
          <div><div className="kicker">{t.kind} · {t.clip}</div><p className="mt-1 font-serif text-[20px] text-ink">&ldquo;{t.text}&rdquo;</p></div>
          {done[t.i] ? <span className="text-[14px] text-green" data-testid={`bl-typed-done-${t.i}`}>{done[t.i]}</span> : (
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setDone({ ...done, [t.i]: "Shown" })} className={btn.primary}>Show</button>
              <button type="button" onClick={() => setDone({ ...done, [t.i]: "Kept private" })} className={btn.outline}>Keep private</button>
              <label className="text-[13px] text-ink2"><span className="sr-only">Group with</span>
                <select defaultValue="" onChange={(e) => e.target.value && setDone({ ...done, [t.i]: `Grouped with “${e.target.value}”` })} className="min-h-11 border border-line bg-card px-2 text-[14px] text-ink">
                  <option value="">Group with…</option>{NAMES.map((n) => <option key={n.name}>{n.name}</option>)}</select></label>
            </div>)}
        </li>))}</ul>
      <p className="text-[13px] text-muted">&ldquo;Show&rdquo; lets the answer appear in results and in the grouped names. &ldquo;Keep private&rdquo; keeps it out of sight and out of the counts. &ldquo;Group with…&rdquo; merges it into a name you already have.</p>
    </div>
  );
}

function Decide() {
  const START: Partial<Record<FrameId, string>> = { satire: "Merge with…", persuasion: "Rename" };
  const [acts, setActs] = useState<Record<FrameId, string>>(() => Object.fromEntries(FRAMES.map((f) => [f.id, START[f.id] ?? "Keep"])) as Record<FrameId, string>);
  const [detail, setDetail] = useState<Partial<Record<FrameId, string>>>({ satire: "opinion", persuasion: "" });
  const [added, setAdded] = useState<string[]>([]), [why, setWhy] = useState(""), [sure, setSure] = useState(false), [locked, setLocked] = useState(false);
  const count = (a: string) => FRAMES.filter((f) => acts[f.id] === a).length;
  const total = FRAMES.length - count("Merge with…") - count("Remove") + added.length;
  const mixTop = (f: FrameId) => { const o = FRAMES.filter((x) => x.id !== f).map((x) => [x.id, mixOf(f, x.id)] as const).sort((a, b) => b[1] - a[1])[0]; return `mixed up most with ${name(o[0])} (${o[1]}%)`; };
  if (locked) return <div className={`${panel} flex flex-col gap-3`} data-testid="bl-locked"><h2 className="font-serif text-[32px] text-ink">Frames version 1 is locked (preview).</h2><p className="text-[15px] text-ink2">In the real Bench this records the decision and your reasons in the decision log, closes the Frame Lab and opens the Sorting Room. Nothing has changed here.</p><button type="button" onClick={() => setLocked(false)} className={`${btn.outline} self-start`}>Back</button></div>;
  return (
    <div className="flex flex-col gap-5">
      <H title="Decide the frames" line="A frame earns its place when people agree on it, it is used, and it is clearly different from the others." />
      <ul className="flex flex-col gap-2">{FRAMES.map((f) => (
        <li key={f.id} className="grid gap-3 border border-line bg-card p-4 md:grid-cols-[minmax(0,1fr)_auto]" data-testid={`bl-frame-${f.id}`}>
          <div><div className="flex items-baseline gap-3"><span className="font-serif text-[22px] text-ink">{f.name}</span><span className={`tabular-nums ${AGREE[f.id] >= 70 ? "text-green" : "text-sienna"}`}>{AGREE[f.id]}%</span></div>
            <p className="text-[13px] text-ink2">agreement · {mixTop(f.id)}</p>
            {acts[f.id] === "Rename" && <label className="mt-2 block max-w-xs text-[13px] text-ink">New name<input value={detail[f.id] ?? ""} onChange={(e) => setDetail({ ...detail, [f.id]: e.target.value })} placeholder="[NEW NAME]" className={field} /></label>}
            {acts[f.id] === "Merge with…" && <label className="mt-2 block max-w-xs text-[13px] text-ink">Merge into<select value={detail[f.id] ?? ""} onChange={(e) => setDetail({ ...detail, [f.id]: e.target.value })} className={field}>{FRAMES.filter((x) => x.id !== f.id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>}
          </div>
          <div className="flex flex-wrap items-start gap-1.5" role="group" aria-label={`What to do with ${f.name}`}>
            {["Keep", "Rename", "Merge with…", "Remove"].map((a) => <button key={a} type="button" aria-pressed={acts[f.id] === a} onClick={() => setActs({ ...acts, [f.id]: a })} className="min-h-11 border border-[#6E6D68] px-3 text-[14px] text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper">{a}</button>)}
          </div>
        </li>))}</ul>
      <div className={panel}><h3 className="font-serif text-[22px] text-ink">Candidates from &ldquo;None of these fit&rdquo;</h3>
        <ul className="mt-2">{NAMES.slice(0, 3).map((c) => <li key={c.name} className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-2"><span className="text-ink">{c.name} <span className="text-[13px] text-muted">typed {c.n} times</span></span>
          {added.includes(c.name) ? <span className="text-[14px] text-green">Added as a new frame</span> : <button type="button" onClick={() => setAdded([...added, c.name])} className={btn.outline}>Add as a new frame</button>}</li>)}</ul></div>
      <label className="flex flex-col gap-1 text-[14px] font-medium text-ink">Why these changes? (required, kept with the decision)
        <textarea value={why} onChange={(e) => setWhy(e.target.value)} rows={4} className="border border-line bg-card p-3 text-[15px] font-normal" data-testid="bl-why" /></label>
      <div className="flex flex-col gap-3 bg-ink p-5 text-paper">
        <div className="font-serif text-[22px]">Frames version 1: {total} frames</div>
        <p className="text-[14px] text-[#CFCDC6]">{count("Keep")} kept · {count("Rename")} renamed · {count("Merge with…")} merged into another · {count("Remove")} removed · {added.length} added</p>
        <label className="flex min-h-11 items-start gap-3 text-[14px]"><input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} className="mt-0.5 h-5 w-5" data-testid="bl-sure" />I understand. This opens the Sorting Room and can&apos;t be undone without a new version.</label>
        <button type="button" disabled={!sure || !why.trim()} onClick={() => setLocked(true)} className="min-h-[52px] bg-[#D9F26B] px-5 text-[16px] font-semibold text-ink disabled:opacity-40" data-testid="bl-lock">Lock frames version 1</button>
        {(!sure || !why.trim()) && <p className="text-[13px] text-[#CFCDC6]">Write why, and tick the box, to lock.</p>}
      </div>
    </div>
  );
}

function Gold({ go }: { go: (t: Tab) => void }) {
  const queue = CLIPS.filter((c) => !c.gone);
  const [i, setI] = useState(0), [pick, setPick] = useState<FrameId | null>(null), [why, setWhy] = useState(""), [border, setBorder] = useState(false);
  const [tally, setTally] = useState(GOLD_TALLY), [graded, setGraded] = useState(39);
  const c: Clip = queue[i % queue.length];
  const split = (Object.entries(c.spread) as [FrameId, number][]).sort((a, b) => b[1] - a[1]).map(([f, n]) => `${name(f)} ${n}%`).join(" · ");
  const save = () => { if (!pick) return; setTally({ ...tally, [pick]: tally[pick] + 1 }); setGraded(graded + 1); if (border) go("ruling"); else { setI(i + 1); setPick(null); setWhy(""); setBorder(false); } };
  return (
    <div className="flex flex-col gap-5">
      <H title="Grade the gold set" line="Your answer and one line of reasoning. This is the standard moderators train on." />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className={`${panel} flex flex-col gap-4`}>
          <div className="kicker">{c.title} · {c.topic}</div>
          <p className="text-[15px] text-ink2">{c.body}</p>
          <dl className="grid gap-1 text-[14px]"><div><dt className="inline text-muted">How members sorted it: </dt><dd className="inline text-ink">{split}</dd></div><div><dt className="inline text-muted">Maker&apos;s intent: </dt><dd className="inline text-ink">not known</dd></div></dl>
          <fieldset><legend className="mb-2 text-[14px] font-medium text-ink">The gold answer</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{FRAMES.map((f) => <button key={f.id} type="button" aria-pressed={pick === f.id} onClick={() => setPick(f.id)} className="min-h-11 border border-line text-[14px] aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper" data-testid={`bl-gold-${f.id}`}>{f.name}</button>)}</div></fieldset>
          <label className={lab}>One line of reasoning (trainees see this after they answer)<input value={why} onChange={(e) => setWhy(e.target.value)} placeholder={pick ? `This is ${name(pick)} because…` : "This is … because…"} className={field} /></label>
          <label className="flex min-h-11 items-center gap-3 text-[14px] text-ink"><input type="checkbox" checked={border} onChange={(e) => setBorder(e.target.checked)} className="h-5 w-5" />Borderline: also write it up in the case book</label>
          <div className="flex flex-wrap gap-2"><button type="button" onClick={() => setI(i + 1)} className={btn.outline}>Skip this clip</button><button type="button" disabled={!pick || !why.trim()} onClick={save} className={`${btn.primary} disabled:opacity-50`} data-testid="bl-gold-save">Save and next</button></div>
        </div>
        <div className={panel}><h3 className="font-serif text-[22px] text-ink">The gold set so far</h3><p className="text-[13px] text-ink2">The aim is 10 or more per frame, borderline ones included.</p>
          <ul className="mt-3 flex flex-col gap-2">{FRAMES.map((f) => <li key={f.id} className="grid grid-cols-[6rem_minmax(0,1fr)_3.5rem] items-center gap-2 text-[13px]"><span>{f.name}</span><span className="h-2 bg-line"><span className="block h-2" style={{ width: `${Math.min(100, tally[f.id] * 10)}%`, background: tally[f.id] >= 10 ? "#1B4332" : "#8FB39C" }} /></span><span className="text-right tabular-nums">{tally[f.id]} of 10</span></li>)}</ul>
          <p className="mt-3 text-[13px] text-ink2">{graded} graded · {Math.max(0, 60 - graded)} to go · 12 marked borderline</p></div>
      </div>
    </div>
  );
}

function Ruling() {
  const cases = CLIPS.filter((c) => c.borderline);
  const [id, setId] = useState(cases[0].id);
  const c = cases.find((x) => x.id === id)!;
  const [a, b] = topTwo(c);
  const [is, setIs] = useState<FrameId>(c.gold), [not, setNot] = useState<FrameId>((a === c.gold ? b : a)!);
  const [reason, setReason] = useState(""), [test, setTest] = useState(""), [toGold, setToGold] = useState(true), [inLesson, setInLesson] = useState(true), [saved, setSaved] = useState("");
  const choose = (n: string) => { const x = cases.find((y) => y.id === n)!; const [p, q] = topTwo(x); setId(n); setIs(x.gold); setNot((p === x.gold ? q : p)!); setReason(""); setTest(""); setSaved(""); };
  return (
    <div className="flex flex-col gap-5">
      <H title="Write the ruling" line="A hard case, written down once, so every sorter rules the same way next time." />
      <label className="max-w-md text-[14px] font-medium text-ink">Clip<select value={id} onChange={(e) => choose(e.target.value)} className={field}>{cases.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select></label>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className={`${panel} flex flex-col gap-4`}>
          <div className="flex flex-wrap items-center gap-2 font-serif text-[24px] text-ink">This is
            <select value={is} onChange={(e) => setIs(e.target.value as FrameId)} className="min-h-11 border border-ink bg-card px-2 text-[18px]" aria-label="This is">{FRAMES.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select>, not
            <select value={not} onChange={(e) => setNot(e.target.value as FrameId)} className="min-h-11 border border-line bg-card px-2 text-[18px]" aria-label="Not">{FRAMES.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select>, because…</div>
          <label className={lab}>The reason<textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={4} className="border border-line bg-card p-3 text-[15px] font-normal" data-testid="bl-reason" /></label>
          <label className={lab}>The test, in one line (optional)<input value={test} onChange={(e) => setTest(e.target.value)} placeholder={`If …, it is ${name(is)}. If not, it is ${name(not)}.`} className={field} /></label>
          <label className="flex min-h-11 items-center gap-3 text-[14px] text-ink"><input type="checkbox" checked={toGold} onChange={(e) => setToGold(e.target.checked)} className="h-5 w-5" />Add this clip to the gold set as {name(is)}</label>
          <label className="flex min-h-11 items-center gap-3 text-[14px] text-ink"><input type="checkbox" checked={inLesson} onChange={(e) => setInLesson(e.target.checked)} className="h-5 w-5" />Show it as the borderline example in the {name(is)} lesson</label>
          <div className="flex flex-wrap gap-2"><button type="button" disabled={!reason.trim()} onClick={() => setSaved("Added to the case book (preview: not kept).")} className={`${btn.primary} disabled:opacity-50`} data-testid="bl-rule-add">Add to the case book</button>
            <button type="button" onClick={() => setSaved("Saved as a draft (preview: not kept).")} className={btn.outline}>Save as draft</button></div>
          {saved && <p role="status" className="text-[14px] text-green" data-testid="bl-rule-saved">{saved}</p>}
        </div>
        <div className="flex flex-col gap-4">
          <div className={panel}><div className="kicker">{c.title}</div><p className="mt-2 text-[14px] text-ink2">{c.body}</p></div>
          <div className={panel}><h3 className="text-[14px] font-medium text-ink">How members split</h3>
            <ul className="mt-2 flex flex-col gap-1.5">{(Object.entries(c.spread) as [FrameId, number][]).sort((x, y) => y[1] - x[1]).map(([f, n]) => <li key={f} className="grid grid-cols-[6rem_minmax(0,1fr)_3rem] items-center gap-2 text-[13px]"><span>{name(f)}</span><span className="h-2 bg-line"><span className="block h-2 bg-green" style={{ width: `${n}%` }} /></span><span className="text-right tabular-nums">{n}%</span></li>)}</ul></div>
          <div className={panel}><h3 className="text-[14px] font-medium text-ink">What members said in &ldquo;why?&rdquo;</h3><p className="mt-1 text-[14px] text-ink2">Shown here once members&apos; notes are saved and you&apos;ve chosen to show them.</p></div>
        </div>
      </div>
    </div>
  );
}

function Drift() {
  return (
    <div className="flex flex-col gap-5">
      <H title="Drift checks" line="Gold clips slipped into a moderator's queue, unannounced. One moderator so far: you." />
      <div className={panel}>
        <div className="flex flex-wrap items-baseline justify-between gap-2"><h3 className="font-serif text-[22px] text-ink">The owner (you)</h3><span className="text-[14px] text-ink2">Steady overall, with one dip in week 6.</span></div>
        <div className="mt-4 flex h-40 items-end gap-2" role="img" aria-label={`Agreement week by week: ${DRIFT.weeks.join("%, ")}%`}>
          {DRIFT.weeks.map((w, i) => <div key={i} className="flex flex-1 flex-col items-center gap-1"><span className="text-[11px] tabular-nums text-ink2">{w}%</span><span className="w-full" style={{ height: `${w}%`, background: w >= PASS_PCT ? "#1B4332" : "#8FB39C" }} /><span className="text-[11px] text-muted">Wk {i + 1}</span></div>)}
        </div>
        <p className="mt-3 text-[12px] text-muted">Agreement with the gold answers on hidden clips, week by week. Paler bars are below the mark ([PASS MARK, ABOUT {PASS_PCT}%]).</p>
      </div>
      <div className={panel}><h3 className="font-serif text-[22px] text-ink">Where it slipped</h3>
        <p className="text-[14px] text-ink2">{DRIFT.seen} hidden gold clips seen · {DRIFT.overall}% agreement overall · {DRIFT.recent}% over the last four weeks</p>
        <ul className="mt-2">{DRIFT.misses.map((m) => <li key={m.name} className="flex flex-wrap justify-between gap-2 border-b border-line py-2 text-[14px]"><span className="text-ink">{m.name}</span><span className="text-ink2">{m.what}</span></li>)}</ul>
        <button type="button" className={`${btn.outline} mt-4`}>Send a refresher</button>
        <p className="mt-2 text-[13px] text-muted">A refresher is a short return to the Sorting Room on the frames that slipped. It is not a punishment.</p>
      </div>
    </div>
  );
}

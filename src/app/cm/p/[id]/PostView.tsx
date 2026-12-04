"use client";
// One CM post (plan §5): the pinned label, the words, "How did you take it?" and, only after you answer, the gap
// between the label and how readers took it. Your reading is private; only totals are ever shown.
import Link from "next/link";
import { useEffect, useState } from "react";
import PostLabel, { ShelfDot } from "@/components/cm/Label";
import PostCard, { ago, host } from "@/components/cm/PostCard";
import Thumb, { Avatar, readTime } from "@/components/cm/Thumb";
import { SHELF, shelfName, tallyFor, topicOf, useCm, type Dose, type Me, type Post, type ReportReason } from "@/lib/cm";
import { FRAMES, frameOf, type FrameId } from "@/lib/reading";

const pill = (on: boolean) => `min-h-10 rounded-full border px-3.5 text-[13px] ${on ? "border-[#0f0f0f] bg-[#0f0f0f] text-white" : "border-[#d9d9d9] bg-white hover:bg-[#f2f2f2]"}`;

export default function PostView({ id }: { id: string }) {
  const cm = useCm();
  const p = cm.all.find((x) => x.id === id);
  const [copied, setCopied] = useState(false);
  useEffect(() => { if (p) cm.takeIn(p); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p?.id]);
  if (!cm.ready) return <main className="min-h-[60vh]" />;
  if (!p) return (
    <main className="mx-auto max-w-[760px] px-4 pb-16 pt-12">
      <h1 className="text-[28px] font-bold">Post not found</h1>
      <p className="mt-2 text-[#606060]">Its maker may have taken it down, or it was posted in another browser (until accounts arrive, posts stay in the browser they were made in).</p>
      <Link href="/cm" className="mt-4 inline-block font-medium text-[#065fd4]">Back to CM</Link>
    </main>
  );
  const t = topicOf(p.topic);
  const more = cm.all.filter((x) => x.frame === p.frame && x.id !== p.id).slice(0, 8);
  const other = cm.all.filter((x) => x.frame !== p.frame && x.topic === p.topic).slice(0, 4);
  const who = p.mine ? "You" : p.by;
  return (
    <main className="mx-auto grid max-w-[1720px] gap-6 px-3 pt-3 sm:px-6 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="min-w-0">
        <div className="-mx-3 sm:mx-0">{p.video
          ? <div className="aspect-video overflow-hidden bg-black sm:rounded-xl"><iframe src={`https://www.youtube-nocookie.com/embed/${p.video}`} title={p.title} className="h-full w-full" allow="encrypted-media; picture-in-picture; fullscreen" data-testid="cm-video" /></div>
          : <Thumb p={p} big rounded="sm:rounded-xl" />}</div>
        <PostLabel p={p} />
        <h1 className="mt-1 text-[20px] font-bold leading-snug sm:text-[22px]" data-testid="cm-post">{p.title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Avatar name={who} size={40} />
          <div className="min-w-0"><div className="text-[16px] font-medium">{who}</div><div className="text-[12.5px] text-[#606060]">{p.sample ? "Made-up sample maker" : p.mine ? "Your post" : ""}</div></div>
          <div className="ml-auto flex flex-wrap gap-2">
            {!p.mine && <a href="#took" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#0f0f0f] px-4 text-[14px] font-medium text-white" data-testid="cm-jump-took">How did you take it?</a>}
            <button type="button" className="inline-flex h-9 items-center rounded-full bg-[#f2f2f2] px-4 text-[14px] font-medium hover:bg-[#e5e5e5]" onClick={async () => { try { await navigator.clipboard.writeText(location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* fine */ } }}>{copied ? "Link copied" : "Share"}</button>
          </div>
        </div>
        <div className="mt-4 rounded-xl bg-[#f2f2f2] p-3 text-[14px]">
          <p className="font-medium">{ago(p.at)} · {t.emoji} {t.name} · {readTime(p)}</p>
          {p.body && <div className="mt-2 whitespace-pre-line text-[15px] leading-relaxed">{p.body}</div>}
          {p.link && !p.video && <p className="mt-3"><a href={p.link} rel="nofollow ugc noopener noreferrer" target="_blank" className="font-medium text-[#065fd4]" data-testid="cm-link">{host(p.link)} ↗</a> <span className="text-[#606060]">· leaves CM; the label doesn’t follow it there</span></p>}
        </div>
        {p.mine ? <Yours p={p} /> : <Took p={p} />}
        {!p.mine && <Report p={p} />}
      </div>
      <aside className="flex min-w-0 flex-col gap-3 pb-6" aria-label="More">
        <h2 className="text-[16px] font-bold">More on the <span style={{ color: SHELF[p.frame].colour }}>{frameOf(p.frame).name}</span> shelf</h2>
        {more.length ? more.map((x) => <PostCard key={x.id} p={x} compact />) : <p className="text-[14px] text-[#606060]">Nothing else here yet.</p>}
        {other.length > 0 && <><h2 className="mt-4 text-[16px] font-bold">More {t.name.toLowerCase()}, other shelves</h2>{other.map((x) => <PostCard key={x.id} p={x} compact />)}</>}
      </aside>
    </main>
  );
}

function Took({ p }: { p: Post }) {
  const cm = useCm();
  const mine = cm.readings[p.id];
  const [taken, setTaken] = useState<FrameId | null>(mine?.takenAs ?? null);
  const [me, setMe] = useState<Me | undefined>(mine?.me);
  const [everyone, setEveryone] = useState<"yes" | "correction" | undefined>(mine?.everyone);
  const [correction, setCorrection] = useState(mine?.correction ?? "");
  const [dose, setDose] = useState<Dose | undefined>(mine?.dose);
  const [editing, setEditing] = useState(!mine);
  const bad = everyone === "correction" && !correction.trim();
  if (mine && !editing) return <Gap p={p} onChange={() => setEditing(true)} />;
  return (
    <section id="took" className="mt-6 scroll-mt-32 rounded-xl border border-[#e5e5e5] bg-white p-4 sm:p-5" aria-labelledby="took-h" data-testid="cm-took-form">
      <h2 id="took-h" className="text-[20px] font-bold">How did you take it?</h2>
      <p className="mt-1 text-[14px] text-[#3f3f3f]">Answer for yourself before you see anyone else’s. Your answer is private; only totals are ever shown.</p>
      <fieldset className="mt-4">
        <legend className="mb-2 text-[14px] font-medium">1. I took this as… <span className="font-normal text-[#606060]">(required)</span></legend>
        <div className="flex flex-wrap gap-1.5">
          {FRAMES.map((f) => (
            <button key={f.id} type="button" aria-pressed={taken === f.id} onClick={() => setTaken(f.id)} data-testid={`cm-take-${f.id}`}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-[13px] ${taken === f.id ? "text-paper" : "border-[#d9d9d9] bg-white hover:bg-[#f2f2f2]"}`}
              style={taken === f.id ? { background: SHELF[f.id].colour, borderColor: SHELF[f.id].colour } : undefined}>{taken !== f.id && <ShelfDot f={f.id} size={9} />}{f.name}</button>
          ))}
        </div>
        {taken && <p className="mt-2 text-[13px] text-[#3f3f3f]">{frameOf(taken).name}: take it as {frameOf(taken).takeAs.toLowerCase().replace(/\.$/, "")}; never {frameOf(taken).never.charAt(0).toLowerCase() + frameOf(taken).never.slice(1)}</p>}
      </fieldset>
      <fieldset className="mt-5">
        <legend className="mb-2 text-[14px] font-medium">2. The me test: if I lived by this, would I be… <span className="font-normal text-[#606060]">(optional)</span></legend>
        <div className="flex flex-wrap gap-1.5">{(["better", "same", "worse"] as Me[]).map((m) => <button key={m} type="button" aria-pressed={me === m} className={pill(me === m)} onClick={() => setMe(me === m ? undefined : m)} data-testid={`cm-me-${m}`}>{m === "same" ? "No different" : m === "better" ? "Better off" : "Worse off"}</button>)}</div>
      </fieldset>
      <fieldset className="mt-5">
        <legend className="mb-2 text-[14px] font-medium">3. The everyone test: if everyone took it the way I did, would the world be better than it is today? <span className="font-normal text-[#606060]">(optional)</span></legend>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" aria-pressed={everyone === "yes"} className={pill(everyone === "yes")} onClick={() => setEveryone(everyone === "yes" ? undefined : "yes")} data-testid="cm-everyone-yes">Yes</button>
          <button type="button" aria-pressed={everyone === "correction"} className={pill(everyone === "correction")} onClick={() => setEveryone(everyone === "correction" ? undefined : "correction")} data-testid="cm-everyone-correction">A correction</button>
        </div>
        {everyone === "correction" && (
          <label className="mt-2 block text-[13px]">What’s the correction, and why would it be good for everyone?
            <textarea value={correction} onChange={(e) => setCorrection(e.target.value.slice(0, 500))} rows={3} className="mt-1 w-full rounded-lg border border-[#d9d9d9] bg-white p-2 text-[15px]" data-testid="cm-correction" /></label>
        )}
      </fieldset>
      <fieldset className="mt-5">
        <legend className="mb-2 text-[14px] font-medium">4. The dose: how much of this would I take in? <span className="font-normal text-[#606060]">(optional)</span></legend>
        <div className="flex flex-wrap gap-1.5">{(["once", "sometimes", "often"] as Dose[]).map((x) => <button key={x} type="button" aria-pressed={dose === x} className={pill(dose === x)} onClick={() => setDose(dose === x ? undefined : x)} data-testid={`cm-dose-${x}`}>{x === "once" ? "Once is enough" : x === "sometimes" ? "Now and then" : "Often"}</button>)}</div>
      </fieldset>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="button" disabled={!taken || bad} onClick={() => { if (!taken) return; cm.read(p.id, { takenAs: taken, me, everyone, correction: everyone === "correction" ? correction.trim() : undefined, dose }); setEditing(false); }}
          className="min-h-11 rounded-full bg-[#0f0f0f] px-5 text-sm font-medium text-white disabled:opacity-40" data-testid="cm-took-save">Save my reading</button>
        {!taken && <span className="text-[13px] text-[#606060]">Choose what you took it as first.</span>}
        {bad && <span className="text-[13px] text-sienna">Write the correction, or untick it.</span>}
        {mine && <button type="button" className="text-[13px] text-[#606060] underline underline-offset-4" onClick={() => setEditing(false)}>Cancel</button>}
      </div>
    </section>
  );
}

function Gap({ p, onChange }: { p: Post; onChange: () => void }) {
  const cm = useCm();
  const mine = cm.readings[p.id];
  const t = tallyFor(p, mine);
  const rows = (Object.entries(t.tally) as [FrameId, number][]).sort((a, b) => b[1] - a[1]);
  const leak = mine.takenAs !== p.frame;
  const s = p.sample;
  return (
    <section className="mt-6 rounded-xl border border-[#e5e5e5] bg-white p-4 sm:p-5" aria-labelledby="gap-h" data-testid="cm-gap">
      <h2 id="gap-h" className="text-[20px] font-bold">The label and the readings</h2>
      <p className="mt-1 text-[15px]" data-testid="cm-gap-line">
        {t.pct === null ? "No readings yet." : <><strong className="font-medium">{t.pct}%</strong> of {t.n} {t.n === 1 ? "reader" : "readers"} took this as {shelfName(p.frame)}, as labelled.</>}
      </p>
      <div className="mt-3 flex h-4 w-full overflow-hidden rounded-[2px] bg-hover" role="img" aria-label={rows.map(([f, n]) => `${shelfName(f)} ${Math.round((n / t.n) * 100)}%`).join(", ")}>
        {rows.map(([f, n]) => <span key={f} style={{ width: `${(n / t.n) * 100}%`, background: SHELF[f].colour, opacity: f === p.frame ? 1 : 0.55 }} />)}
      </div>
      <ul className="mt-3 grid gap-1 text-[13.5px] sm:grid-cols-2">
        {rows.map(([f, n]) => <li key={f} className="flex items-center gap-2"><ShelfDot f={f} /> {shelfName(f)} <span className="text-[#606060]">{Math.round((n / t.n) * 100)}%{f === p.frame ? " · the label" : ""}{f === mine.takenAs ? " · you" : ""}</span></li>)}
      </ul>
      {s && <p className="mt-3 text-[13.5px] text-[#3f3f3f]">Everyone test: {s.everyoneYes + (mine.everyone === "yes" ? 1 : 0)} said yes, {s.correction + (mine.everyone === "correction" ? 1 : 0)} offered a correction. Me test: {s.better + (mine.me === "better" ? 1 : 0)} better off, {s.worse + (mine.me === "worse" ? 1 : 0)} worse off.</p>}
      <div className={`mt-4 border-l-4 px-4 py-2 text-[14px] ${leak ? "border-sienna bg-white" : "border-green bg-white"}`} data-testid="cm-leak" data-leak={leak ? "1" : "0"}>
        {leak
          ? <>You took this as <strong className="font-medium">{shelfName(mine.takenAs)}</strong>; its maker labelled it <strong className="font-medium">{shelfName(p.frame)}</strong>. That gap is a context leak: either the label doesn’t fit, or the reading carried it somewhere it wasn’t made for. Worth a second look. If the label lies, you can report it as counterfeit below.</>
          : <>You took it as labelled. Now apply the frame’s rule: <strong className="font-medium">take it as {frameOf(p.frame).takeAs.toLowerCase().replace(/\.$/, "")}</strong>.</>}
      </div>
      {s && <p className="mt-3 text-[12px] text-[#606060]">The other readers here are a made-up sample until accounts arrive. Your reading is added on top and kept only in this browser.</p>}
      <div className="mt-4 flex gap-4 text-[13px]">
        <button type="button" className="underline underline-offset-4" onClick={onChange} data-testid="cm-took-change">Change my reading</button>
        <button type="button" className="text-[#606060] underline underline-offset-4" onClick={() => cm.unread(p.id)} data-testid="cm-took-remove">Take my reading back</button>
      </div>
    </section>
  );
}

function Yours({ p }: { p: Post }) {
  const cm = useCm();
  const [sure, setSure] = useState(false);
  return (
    <section className="mt-6 rounded-xl border border-[#e5e5e5] bg-white p-4 sm:p-5" data-testid="cm-yours">
      <h2 className="text-[20px] font-bold">Your post</h2>
      <p className="mt-1 text-[14px] text-[#3f3f3f]">You can’t read your own post into the totals. Other readers’ readings will appear here once accounts arrive; for now this post is in this browser only.</p>
      <label className="mt-4 flex flex-wrap items-center gap-2 text-[14px]">Relabel it as
        <select value={p.frame} onChange={(e) => cm.relabel(p.id, e.target.value as FrameId)} className="min-h-10 rounded-lg border border-[#d9d9d9] bg-white px-2" data-testid="cm-relabel">
          {FRAMES.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
        <span className="text-[12.5px] text-[#606060]">Allowed, and every change shows on the label.</span>
      </label>
      <div className="mt-4">{sure
        ? <span className="text-[14px]">Take it down for good? <button type="button" className="ml-2 text-sienna underline underline-offset-4" onClick={() => cm.removePost(p.id)} data-testid="cm-delete-yes">Yes, take it down</button> <button type="button" className="ml-3 underline underline-offset-4" onClick={() => setSure(false)}>No</button></span>
        : <button type="button" className="text-[13px] text-[#606060] underline underline-offset-4" onClick={() => setSure(true)} data-testid="cm-delete">Take this post down</button>}</div>
    </section>
  );
}

const REASONS: { id: ReportReason; name: string; line: string }[] = [
  { id: "counterfeit", name: "The label lies", line: "It was made as something else (an advert labelled as a story, persuasion labelled as fact)." },
  { id: "illegal", name: "It’s illegal", line: "Threats, abuse, hate, sharing someone’s private details, and the like." },
  { id: "unsafe", name: "It’s dangerous", line: "Could get someone hurt if followed." },
];
function Report({ p }: { p: Post }) {
  const cm = useCm();
  const done = cm.reports[p.id];
  return (
    <details className="mt-6 text-[14px]" data-testid="cm-report">
      <summary className="inline-flex min-h-11 cursor-pointer items-center text-[#606060] underline underline-offset-4">{done ? "Reported ✓" : "Report this post"}</summary>
      {done ? <p className="mt-2 text-[#3f3f3f]">Thank you. You reported it as: {REASONS.find((r) => r.id === done)!.name.toLowerCase()}. Low quality is never a reason to remove a post on CM; a lying label, the law and safety are. (Reports reach the editor once accounts arrive.)</p> : (
        <ul className="mt-2 flex flex-col gap-2">
          {REASONS.map((r) => <li key={r.id}><button type="button" className="min-h-10 rounded-lg border border-[#d9d9d9] bg-white px-3 py-1.5 text-left hover:bg-[#f2f2f2]" onClick={() => cm.report(p.id, r.id)} data-testid={`cm-report-${r.id}`}><strong className="font-medium">{r.name}</strong> <span className="text-[#3f3f3f]">· {r.line}</span></button></li>)}
        </ul>
      )}
    </details>
  );
}

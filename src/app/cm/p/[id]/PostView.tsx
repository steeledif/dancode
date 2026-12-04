"use client";
// One CM post (plan §5): the pinned label, the words, "How did you take it?" and, only after you answer, the gap
// between the label and how readers took it. Your reading is private; only totals are ever shown.
import Link from "next/link";
import { useEffect, useState } from "react";
import PostLabel, { ShelfDot } from "@/components/cm/Label";
import { ago, host } from "@/components/cm/PostCard";
import { SHELF, shelfName, tallyFor, useCm, type Dose, type Me, type Post, type ReportReason } from "@/lib/cm";
import { FRAMES, frameOf, type FrameId } from "@/lib/reading";

const pill = (on: boolean) => `min-h-10 rounded-full border px-3.5 text-[13px] ${on ? "border-ink bg-ink text-paper" : "border-chip bg-card hover:border-ink"}`;

export default function PostView({ id }: { id: string }) {
  const cm = useCm();
  const p = cm.all.find((x) => x.id === id);
  useEffect(() => { if (p) cm.takeIn(p); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p?.id]);
  if (!cm.ready) return <main className="mx-auto min-h-[60vh] max-w-[760px] px-4 pt-10" />;
  if (!p) return (
    <main className="mx-auto max-w-[760px] px-4 pb-16 pt-12 sm:px-8">
      <h1 className="font-serif text-[34px]">Post not found</h1>
      <p className="mt-2 text-ink2">It may have been taken down by its maker, or it was posted in another browser (until accounts arrive, posts stay in the browser they were made in).</p>
      <Link href="/cm" className="mt-4 inline-block underline underline-offset-4">Back to the shelves</Link>
    </main>
  );
  return (
    <main className="mx-auto max-w-[760px] px-4 pb-16 pt-8 sm:px-8">
      <Link href={`/cm#shelf-${p.frame}`} className="text-[13px] text-muted underline underline-offset-4 hover:text-ink">← {shelfName(p.frame)} shelf</Link>
      <article className="mt-3 border border-line bg-card" data-testid="cm-post">
        <PostLabel p={p} />
        <div className="px-5 pb-6 pt-4 sm:px-7">
          <h1 className="font-serif text-[clamp(28px,4.5vw,40px)] leading-tight">{p.title}</h1>
          <p className="mt-1.5 text-[13px] text-muted">{p.mine ? "You" : p.by} · {ago(p.at)}{p.sample ? " · a made-up sample post" : ""}</p>
          {p.body && <div className="mt-4 whitespace-pre-line font-serif text-[19px] leading-relaxed">{p.body}</div>}
          {p.link && <p className="mt-4 text-[14px]"><a href={p.link} rel="nofollow ugc noopener noreferrer" target="_blank" className="underline underline-offset-4" data-testid="cm-link">Open the link ({host(p.link)})</a> <span className="text-muted">· leaves CM; the label doesn’t follow it there</span></p>}
        </div>
      </article>
      {p.mine ? <Yours p={p} /> : <Took p={p} />}
      {!p.mine && <Report p={p} />}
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
    <section id="took" className="mt-6 scroll-mt-28 border border-line bg-sheet p-5 sm:p-6" aria-labelledby="took-h" data-testid="cm-took-form">
      <h2 id="took-h" className="font-serif text-[24px]">How did you take it?</h2>
      <p className="mt-1 text-[14px] text-ink2">Answer for yourself before you see anyone else’s. Your answer is private; only totals are ever shown.</p>
      <fieldset className="mt-4">
        <legend className="mb-2 text-[14px] font-medium">1. I took this as… <span className="font-normal text-muted">(required)</span></legend>
        <div className="flex flex-wrap gap-1.5">
          {FRAMES.map((f) => (
            <button key={f.id} type="button" aria-pressed={taken === f.id} onClick={() => setTaken(f.id)} data-testid={`cm-take-${f.id}`}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-[13px] ${taken === f.id ? "text-paper" : "border-chip bg-card hover:border-ink"}`}
              style={taken === f.id ? { background: SHELF[f.id].colour, borderColor: SHELF[f.id].colour } : undefined}>{taken !== f.id && <ShelfDot f={f.id} size={9} />}{f.name}</button>
          ))}
        </div>
        {taken && <p className="mt-2 text-[13px] text-ink2">{frameOf(taken).name}: take it as {frameOf(taken).takeAs.toLowerCase().replace(/\.$/, "")}; never {frameOf(taken).never.charAt(0).toLowerCase() + frameOf(taken).never.slice(1)}</p>}
      </fieldset>
      <fieldset className="mt-5">
        <legend className="mb-2 text-[14px] font-medium">2. The me test: if I lived by this, would I be… <span className="font-normal text-muted">(optional)</span></legend>
        <div className="flex flex-wrap gap-1.5">{(["better", "same", "worse"] as Me[]).map((m) => <button key={m} type="button" aria-pressed={me === m} className={pill(me === m)} onClick={() => setMe(me === m ? undefined : m)} data-testid={`cm-me-${m}`}>{m === "same" ? "No different" : m === "better" ? "Better off" : "Worse off"}</button>)}</div>
      </fieldset>
      <fieldset className="mt-5">
        <legend className="mb-2 text-[14px] font-medium">3. The everyone test: if everyone took it the way I did, would the world be better than it is today? <span className="font-normal text-muted">(optional)</span></legend>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" aria-pressed={everyone === "yes"} className={pill(everyone === "yes")} onClick={() => setEveryone(everyone === "yes" ? undefined : "yes")} data-testid="cm-everyone-yes">Yes</button>
          <button type="button" aria-pressed={everyone === "correction"} className={pill(everyone === "correction")} onClick={() => setEveryone(everyone === "correction" ? undefined : "correction")} data-testid="cm-everyone-correction">A correction</button>
        </div>
        {everyone === "correction" && (
          <label className="mt-2 block text-[13px]">What’s the correction, and why would it be good for everyone?
            <textarea value={correction} onChange={(e) => setCorrection(e.target.value.slice(0, 500))} rows={3} className="mt-1 w-full border border-chip bg-card p-2 text-[15px]" data-testid="cm-correction" /></label>
        )}
      </fieldset>
      <fieldset className="mt-5">
        <legend className="mb-2 text-[14px] font-medium">4. The dose: how much of this would I take in? <span className="font-normal text-muted">(optional)</span></legend>
        <div className="flex flex-wrap gap-1.5">{(["once", "sometimes", "often"] as Dose[]).map((x) => <button key={x} type="button" aria-pressed={dose === x} className={pill(dose === x)} onClick={() => setDose(dose === x ? undefined : x)} data-testid={`cm-dose-${x}`}>{x === "once" ? "Once is enough" : x === "sometimes" ? "Now and then" : "Often"}</button>)}</div>
      </fieldset>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="button" disabled={!taken || bad} onClick={() => { if (!taken) return; cm.read(p.id, { takenAs: taken, me, everyone, correction: everyone === "correction" ? correction.trim() : undefined, dose }); setEditing(false); }}
          className="min-h-11 rounded-full bg-ink px-5 text-sm font-medium text-paper disabled:opacity-40" data-testid="cm-took-save">Save my reading</button>
        {!taken && <span className="text-[13px] text-muted">Choose what you took it as first.</span>}
        {bad && <span className="text-[13px] text-sienna">Write the correction, or untick it.</span>}
        {mine && <button type="button" className="text-[13px] text-muted underline underline-offset-4" onClick={() => setEditing(false)}>Cancel</button>}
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
    <section className="mt-6 border border-line bg-sheet p-5 sm:p-6" aria-labelledby="gap-h" data-testid="cm-gap">
      <h2 id="gap-h" className="font-serif text-[24px]">The label and the readings</h2>
      <p className="mt-1 text-[15px]" data-testid="cm-gap-line">
        {t.pct === null ? "No readings yet." : <><strong className="font-medium">{t.pct}%</strong> of {t.n} {t.n === 1 ? "reader" : "readers"} took this as {shelfName(p.frame)}, as labelled.</>}
      </p>
      <div className="mt-3 flex h-4 w-full overflow-hidden rounded-[2px] bg-hover" role="img" aria-label={rows.map(([f, n]) => `${shelfName(f)} ${Math.round((n / t.n) * 100)}%`).join(", ")}>
        {rows.map(([f, n]) => <span key={f} style={{ width: `${(n / t.n) * 100}%`, background: SHELF[f].colour, opacity: f === p.frame ? 1 : 0.55 }} />)}
      </div>
      <ul className="mt-3 grid gap-1 text-[13.5px] sm:grid-cols-2">
        {rows.map(([f, n]) => <li key={f} className="flex items-center gap-2"><ShelfDot f={f} /> {shelfName(f)} <span className="text-muted">{Math.round((n / t.n) * 100)}%{f === p.frame ? " · the label" : ""}{f === mine.takenAs ? " · you" : ""}</span></li>)}
      </ul>
      {s && <p className="mt-3 text-[13.5px] text-ink2">Everyone test: {s.everyoneYes + (mine.everyone === "yes" ? 1 : 0)} said yes, {s.correction + (mine.everyone === "correction" ? 1 : 0)} offered a correction. Me test: {s.better + (mine.me === "better" ? 1 : 0)} better off, {s.worse + (mine.me === "worse" ? 1 : 0)} worse off.</p>}
      <div className={`mt-4 border-l-4 px-4 py-2 text-[14px] ${leak ? "border-sienna bg-card" : "border-green bg-card"}`} data-testid="cm-leak" data-leak={leak ? "1" : "0"}>
        {leak
          ? <>You took this as <strong className="font-medium">{shelfName(mine.takenAs)}</strong>; its maker labelled it <strong className="font-medium">{shelfName(p.frame)}</strong>. That gap is a context leak: either the label doesn’t fit, or the reading carried it somewhere it wasn’t made for. Worth a second look. If the label lies, you can report it as counterfeit below.</>
          : <>You took it as labelled. Now apply the frame’s rule: <strong className="font-medium">take it as {frameOf(p.frame).takeAs.toLowerCase().replace(/\.$/, "")}</strong>.</>}
      </div>
      {s && <p className="mt-3 text-[12px] text-muted">The other readers here are a made-up sample until accounts arrive. Your reading is added on top and kept only in this browser.</p>}
      <div className="mt-4 flex gap-4 text-[13px]">
        <button type="button" className="underline underline-offset-4" onClick={onChange} data-testid="cm-took-change">Change my reading</button>
        <button type="button" className="text-muted underline underline-offset-4" onClick={() => cm.unread(p.id)} data-testid="cm-took-remove">Take my reading back</button>
      </div>
    </section>
  );
}

function Yours({ p }: { p: Post }) {
  const cm = useCm();
  const [sure, setSure] = useState(false);
  return (
    <section className="mt-6 border border-line bg-sheet p-5 sm:p-6" data-testid="cm-yours">
      <h2 className="font-serif text-[22px]">Your post</h2>
      <p className="mt-1 text-[14px] text-ink2">You can’t read your own post into the totals. Other readers’ readings will appear here once accounts arrive; for now this post is in this browser only.</p>
      <label className="mt-4 flex flex-wrap items-center gap-2 text-[14px]">Relabel it as
        <select value={p.frame} onChange={(e) => cm.relabel(p.id, e.target.value as FrameId)} className="min-h-10 border border-chip bg-card px-2" data-testid="cm-relabel">
          {FRAMES.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
        <span className="text-[12.5px] text-muted">Allowed, and every change shows on the label.</span>
      </label>
      <div className="mt-4">{sure
        ? <span className="text-[14px]">Take it down for good? <button type="button" className="ml-2 text-sienna underline underline-offset-4" onClick={() => cm.removePost(p.id)} data-testid="cm-delete-yes">Yes, take it down</button> <button type="button" className="ml-3 underline underline-offset-4" onClick={() => setSure(false)}>No</button></span>
        : <button type="button" className="text-[13px] text-muted underline underline-offset-4" onClick={() => setSure(true)} data-testid="cm-delete">Take this post down</button>}</div>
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
      <summary className="inline-flex min-h-11 cursor-pointer items-center text-muted underline underline-offset-4">{done ? "Reported ✓" : "Report this post"}</summary>
      {done ? <p className="mt-2 text-ink2">Thank you. You reported it as: {REASONS.find((r) => r.id === done)!.name.toLowerCase()}. Low quality is never a reason to remove a post on CM; a lying label, the law and safety are. (Reports reach the editor once accounts arrive.)</p> : (
        <ul className="mt-2 flex flex-col gap-2">
          {REASONS.map((r) => <li key={r.id}><button type="button" className="min-h-10 border border-chip bg-card px-3 py-1.5 text-left hover:border-ink" onClick={() => cm.report(p.id, r.id)} data-testid={`cm-report-${r.id}`}><strong className="font-medium">{r.name}</strong> <span className="text-ink2">· {r.line}</span></button></li>)}
        </ul>
      )}
    </details>
  );
}

"use client";
// The Sorting Room, preview (docs/frame-lab/PLAN.md §4): learn the standard, practise with feedback, qualify, and the
// case book. Gold answers and reasons are the owner's draft standard (NOT checked). Nothing is saved.
import { useMemo, useState } from "react";
import { CLIPS, PASS_PCT, markGold, shuffled, type Clip } from "@/lib/lab";
import { FRAMES, type FrameId } from "@/lib/reading";
import { SHELF } from "@/lib/cm-data";
import { btn } from "@/components/ui";
import { Bar, ClipCard, PreviewNote } from "./Clip";
import { FrameButtons } from "./FrameButtons";

type Tab = "learn" | "practise" | "qualify" | "cases";
const TABS: { id: Tab; n: number; name: string }[] = [
  { id: "learn", n: 1, name: "Learn" }, { id: "practise", n: 2, name: "Practise" }, { id: "qualify", n: 3, name: "Qualify" }, { id: "cases", n: 4, name: "Case book" },
];
const name = (f: FrameId) => FRAMES.find((x) => x.id === f)!.name;
const runnerUp = (c: Clip) => (Object.entries(c.spread) as [FrameId, number][]).filter(([f]) => f !== c.gold).sort((a, b) => b[1] - a[1])[0]?.[0];

// Practise and the test never share clips: half each, borderline ones spread across both.
function split() {
  const a = shuffled(CLIPS, 77);
  return { practise: a.filter((_, i) => i % 2 === 0), test: a.filter((_, i) => i % 2 === 1) };
}

export default function SortingRoom() {
  const [tab, setTab] = useState<Tab>("learn");
  const sets = useMemo(split, []);
  return (
    <div className="space-y-6">
      <PreviewNote>The Sorting Room opens by invitation once the frames are settled. This preview uses made-up clips and a draft standard, and nothing is saved.</PreviewNote>
      <div role="tablist" aria-label="Sorting Room steps" className="flex overflow-x-auto border-b border-line">
        {TABS.map((t) => (
          <button key={t.id} role="tab" type="button" aria-selected={tab === t.id} onClick={() => setTab(t.id)} data-testid={`sr-tab-${t.id}`}
            className={`min-h-11 shrink-0 border-b-2 px-4 text-[15px] font-medium ${tab === t.id ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}>
            <span className="text-muted">{t.n}.</span> {t.name}
          </button>
        ))}
      </div>
      {tab === "learn" && <Learn />}
      {tab === "practise" && <Run key="p" clips={sets.practise} mode="practise" />}
      {tab === "qualify" && <Run key="q" clips={sets.test} mode="qualify" />}
      {tab === "cases" && <Cases />}
    </div>
  );
}

function Learn() {
  return (
    <section data-testid="sr-learn">
      <p className="mb-5 max-w-2xl text-[16px] text-ink2">Each frame is where a piece of writing or video is meant to land. Read each one with its clear examples and its borderline ones: the borderline examples are where sorters most often go wrong.</p>
      <ul className="grid gap-4 md:grid-cols-2">
        {FRAMES.map((f) => {
          const ex = CLIPS.filter((c) => c.gold === f.id);
          const near = CLIPS.filter((c) => c.borderline && c.gold !== f.id && runnerUp(c) === f.id);
          return (
            <li key={f.id} className="border-t-4 bg-sheet p-5" style={{ borderTopColor: SHELF[f.id].colour }} data-testid={`sr-frame-${f.id}`}>
              <h3 className="flex items-center gap-2 font-serif text-[22px] text-ink">
                <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-full font-sans text-[12px] text-paper" style={{ background: SHELF[f.id].colour }}>{f.rung}</span>{f.name}</h3>
              <dl className="mt-3 space-y-1.5 text-[15px]">
                <div><dt className="inline font-medium text-ink">What it is: </dt><dd className="inline text-ink2">{f.what}</dd></div>
                <div><dt className="inline font-medium text-ink">Meant to land in: </dt><dd className="inline text-ink2">{f.lands}</dd></div>
                <div><dt className="inline font-medium text-ink">Take it as: </dt><dd className="inline text-ink2">{f.takeAs}</dd></div>
                <div><dt className="inline font-medium text-ink">Never: </dt><dd className="inline text-ink2">{f.never}</dd></div>
              </dl>
              {ex.length > 0 && <p className="mt-3 text-[14px] text-ink2"><span className="font-medium text-ink">Examples: </span>{ex.map((c) => `“${c.title}”${c.borderline ? " (borderline)" : ""}`).join("; ")}</p>}
              {near.length > 0 && <p className="mt-2 text-[14px] text-ink2"><span className="font-medium text-ink">Often mistaken for {f.name}: </span>{near.map((c) => `“${c.title}” (it's ${name(c.gold)})`).join("; ")}</p>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Run({ clips, mode }: { clips: Clip[]; mode: "practise" | "qualify" }) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<FrameId | null>(null), [shown, setShown] = useState(false);
  const [answers, setAnswers] = useState<Record<string, FrameId>>({});
  const restart = () => { setI(0); setPick(null); setShown(false); setAnswers({}); };
  if (i >= clips.length) {
    const m = markGold(answers, clips);
    const missed = clips.filter((c) => answers[c.id] !== c.gold);
    return (
      <section className="mx-auto max-w-2xl space-y-4" data-testid="sr-result">
        <h2 className="font-serif text-[28px] text-ink">{mode === "qualify" ? (m.passed ? "You passed" : "Not this time") : "Practice finished"}</h2>
        <p className="text-[16px] text-ink2"><strong className="text-ink" data-testid="sr-score">{m.right} of {m.total} ({m.pct}%)</strong> matched the standard. {mode === "qualify" ? `The pass mark is ${PASS_PCT}%. In the real Sorting Room you also need to reach Careful reader in the Reading practice, and a retake opens after a wait.` : `Qualifying needs ${PASS_PCT}%.`}</p>
        {mode === "qualify" && missed.length > 0 && <ul className="space-y-2 text-[15px] text-ink2">{missed.map((c) => (
          <li key={c.id} className="border-l-2 border-line pl-3"><span className="text-ink">“{c.title}”</span>: you said {answers[c.id] ? name(answers[c.id]) : "nothing"}; the standard says {name(c.gold)}. {c.why}</li>))}</ul>}
        <button type="button" onClick={restart} className={btn.primary} data-testid="sr-again">{mode === "qualify" ? "Take the test again" : "Practise again"}</button>
      </section>
    );
  }
  const c = clips[i];
  const answer = () => { if (!pick) return; setAnswers((a) => ({ ...a, [c.id]: pick })); if (mode === "practise") setShown(true); else next(); };
  const next = () => { setI((n) => n + 1); setPick(null); setShown(false); };
  return (
    <section className="space-y-5" data-testid={`sr-${mode}`}>
      <p className="text-[15px] text-ink2">{mode === "practise" ? "Sort each clip. After each one you'll see the standard's answer and the reason." : `A test on clips you haven't seen in practice. You see your result at the end. Pass mark: ${PASS_PCT}%.`}</p>
      <Bar n={i} of={clips.length} />
      <ClipCard c={c} />
      {!shown ? <>
        <FrameButtons picked={pick} onPick={(f) => f !== "none" && f !== "unsure" && setPick(f)} extras={false} />
        <button type="button" disabled={!pick} onClick={answer} className={`${btn.primary} w-full disabled:opacity-50`} data-testid="sr-answer">{mode === "practise" ? "Check" : i + 1 < clips.length ? "Next clip" : "Finish the test"}</button>
      </> : (
        <div className="space-y-3 border bg-sheet p-5" style={{ borderColor: SHELF[c.gold].colour }} data-testid="sr-feedback">
          <p className="text-[16px] text-ink">{pick === c.gold ? <><strong>Matches the standard:</strong> {name(c.gold)}.</> : <>You said {name(pick!)}. <strong>The standard says {name(c.gold)}.</strong></>}</p>
          <p className="text-[15px] text-ink2">{c.why}</p>
          <button type="button" onClick={next} className={`${btn.primary} w-full`} data-testid="sr-next">{i + 1 < clips.length ? "Next clip" : "See how you did"}</button>
        </div>
      )}
    </section>
  );
}

function Cases() {
  const [q, setQ] = useState("");
  const cases = CLIPS.filter((c) => c.borderline).filter((c) => !q.trim() || `${c.title} ${c.why} ${name(c.gold)} ${name(runnerUp(c)!)}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <section className="space-y-4" data-testid="sr-cases">
      <p className="max-w-2xl text-[16px] text-ink2">Every hard case gets a written ruling. Over time the case book becomes the rulebook: together with the gold set, it is the real definition of each frame.</p>
      <label className="block max-w-md text-[14px] font-medium text-ink">Search the case book
        <input value={q} onChange={(e) => setQ(e.target.value)} type="search" className="mt-1 min-h-11 w-full border border-line bg-paper px-3 text-[16px] font-normal" data-testid="sr-search" /></label>
      {cases.length === 0 && <p className="text-[15px] text-muted">No cases match that search.</p>}
      <ul className="space-y-4">
        {cases.map((c) => (
          <li key={c.id} className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" data-testid={`case-${c.id}`}>
            <ClipCard c={c} />
            <div className="border-l-4 bg-sheet p-5" style={{ borderLeftColor: SHELF[c.gold].colour }}>
              <h3 className="font-serif text-[20px] text-ink">This is {name(c.gold)}, not {name(runnerUp(c)!)}.</h3>
              <p className="mt-2 text-[15px] text-ink2">{c.why}</p>
              <p className="mt-3 text-[13px] text-muted">Draft ruling (sample) · readers split {c.spread[c.gold]}% {name(c.gold)}, {c.spread[runnerUp(c)!]}% {name(runnerUp(c)!)}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

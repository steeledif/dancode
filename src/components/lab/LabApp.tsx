"use client";
// The Frame Lab, preview (docs/frame-lab/PLAN.md §3): the open sort, quick tasks and the frame game. Nothing is saved.
import { useMemo, useState } from "react";
import { CLIPS, WANTS, pairsFrom, shuffled, type Clip, type Want } from "@/lib/lab";
import { FRAMES, type FrameId } from "@/lib/reading";
import { btn } from "@/components/ui";
import { Bar, ClipCard, PreviewNote } from "./Clip";
import { FrameButtons, Spread } from "./FrameButtons";

type View = "start" | "menu" | "sort" | "pairs" | "wants" | "game";
const SEED = 20261204;
const choice = "min-h-12 flex-1 border border-ink px-4 text-[15px] font-medium text-ink hover:bg-hover aria-pressed:bg-ink aria-pressed:text-paper";

export default function LabApp() {
  const [view, setView] = useState<View>("start");
  const [adult, setAdult] = useState(false), [agree, setAgree] = useState(false);
  const [done, setDone] = useState<Partial<Record<View, boolean>>>({});
  const finish = (v: View) => { setDone((d) => ({ ...d, [v]: true })); setView("menu"); };

  if (view === "start") return (
    <section className="mx-auto max-w-xl space-y-5" data-testid="lab-start">
      <PreviewNote />
      <h2 className="font-serif text-[26px] text-ink">Before you start</h2>
      <ul className="list-disc space-y-2 pl-5 text-[16px] text-ink2">
        <li>The Frame Lab helps decide the labels CM will use. You sort short clips, and we look at how everyone sorted them.</li>
        <li>Your answers are used without your name. You can stop at any time, and you can delete your answers.</li>
        <li>The Frame Lab is for adults (18 or over).</li>
      </ul>
      <label className="flex min-h-11 items-start gap-3 text-[15px] text-ink"><input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} className="mt-1 h-5 w-5" data-testid="lab-adult" />I&apos;m 18 or over.</label>
      <label className="flex min-h-11 items-start gap-3 text-[15px] text-ink"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-5 w-5" data-testid="lab-agree" />I&apos;m happy for my answers to be used, without my name, to design CM.</label>
      <button type="button" disabled={!adult || !agree} onClick={() => setView("menu")} className={`${btn.primary} w-full disabled:opacity-50`} data-testid="lab-begin">Start</button>
    </section>
  );

  if (view === "menu") {
    const parts: { v: View; n: string; title: string; text: string; time: string }[] = [
      { v: "sort", n: "A", title: "Make your own piles", text: "Put clips into piles that feel like the same kind of thing, then name each pile. Do this one first, before you see our labels.", time: "About 5 minutes" },
      { v: "pairs", n: "B1", title: "Same kind or different?", text: "Two clips side by side. One tap: are they the same kind of thing?", time: "About 1 minute" },
      { v: "wants", n: "B2", title: "What does it want from you?", text: "Three quick questions about each clip: what it wants, whether it claims to be true, and whether someone paid for it.", time: "About 2 minutes" },
      { v: "game", n: "C", title: "The frame game", text: "Pick the frame you think each clip is, then see how others sorted it.", time: "About 2 minutes" },
    ];
    return (
      <section className="space-y-4" data-testid="lab-menu">
        <PreviewNote />
        <ol className="grid gap-4 md:grid-cols-2">
          {parts.map((p) => (
            <li key={p.v} className="flex flex-col gap-3 border border-line bg-sheet p-5">
              <div className="flex items-center justify-between text-[12px] uppercase tracking-[0.12em] text-muted"><span>Part {p.n}</span><span className="normal-case tracking-normal">{p.time}</span></div>
              <h3 className="font-serif text-[22px] text-ink">{p.title}</h3>
              <p className="flex-1 text-[15px] text-ink2">{p.text}</p>
              <button type="button" onClick={() => setView(p.v)} className={done[p.v] ? btn.outline : btn.primary} data-testid={`lab-open-${p.v}`}>{done[p.v] ? "✓ Done · do it again" : "Start"}</button>
            </li>
          ))}
        </ol>
      </section>
    );
  }
  const back = <button type="button" onClick={() => setView("menu")} className={`${btn.quiet} min-h-11`} data-testid="lab-back">Stop and go back</button>;
  if (view === "sort") return <OpenSort onDone={() => finish("sort")} back={back} />;
  if (view === "pairs") return <Pairs onDone={() => finish("pairs")} back={back} />;
  if (view === "wants") return <Wants onDone={() => finish("wants")} back={back} />;
  return <Game onDone={() => finish("game")} back={back} />;
}

function Finished({ title, children, onDone }: { title: string; children: React.ReactNode; onDone: () => void }) {
  return (
    <section className="mx-auto max-w-xl space-y-4 text-center" data-testid="lab-finished">
      <h2 className="font-serif text-[28px] text-ink">{title}</h2>
      <div className="text-[16px] text-ink2">{children}</div>
      <button type="button" onClick={onDone} className={btn.primary} data-testid="lab-finish">Back to the Frame Lab</button>
    </section>
  );
}

/* ---------- Part A: the open sort ---------- */
function OpenSort({ onDone, back }: { onDone: () => void; back: React.ReactNode }) {
  const clips = useMemo(() => shuffled(CLIPS, SEED).slice(0, 10), []);
  const [piles, setPiles] = useState<{ name: string; ids: string[] }[]>([]);
  const [held, setHeld] = useState<string | null>(null);
  const [ended, setEnded] = useState(false);
  const placed = new Set(piles.flatMap((p) => p.ids));
  const loose = clips.filter((c) => !placed.has(c.id));
  const put = (i: number | "new") => {
    if (!held) return;
    setPiles((ps) => {
      const out = ps.map((p) => ({ ...p, ids: p.ids.filter((x) => x !== held) }));
      if (i === "new") out.push({ name: "", ids: [held] }); else out[i].ids.push(held);
      return out.filter((p) => p.ids.length);
    });
    setHeld(null);
  };
  if (ended) return <Finished title="Thank you" onDone={onDone}>You made {piles.length} piles. In the real Frame Lab, everyone&apos;s piles and pile names are put together to show the kinds of thing people naturally tell apart.</Finished>;
  const byId = (id: string) => clips.find((c) => c.id === id)!;
  return (
    <section className="space-y-5" data-testid="lab-sort">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-serif text-[24px] text-ink">Make your own piles</h2>{back}</div>
      <p className="text-[15px] text-ink2">Tap a clip to pick it up, then tap a pile to put it there, or start a new pile. Make as many piles as you like, and give each pile a short name.</p>
      {loose.length > 0 && <div>
        <h3 className="mb-2 text-[13px] uppercase tracking-[0.12em] text-muted">Still to sort ({loose.length})</h3>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {loose.map((c) => <li key={c.id}><button type="button" onClick={() => setHeld(held === c.id ? null : c.id)} aria-pressed={held === c.id} data-testid={`hold-${c.id}`}
            className="block w-full text-left outline-offset-2 aria-pressed:outline aria-pressed:outline-2 aria-pressed:outline-ink"><ClipCard c={c} small /></button></li>)}
        </ul>
      </div>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {piles.map((p, i) => (
          <div key={i} className="border-2 border-dashed border-line p-3" data-testid={`pile-${i}`}>
            <input value={p.name} onChange={(e) => setPiles((ps) => ps.map((x, j) => j === i ? { ...x, name: e.target.value.slice(0, 40) } : x))}
              placeholder="Name this pile" aria-label={`Name of pile ${i + 1}`} className="mb-2 min-h-11 w-full border border-line bg-paper px-2 text-[15px]" data-testid={`pile-name-${i}`} />
            <ul className="space-y-1 text-[14px] text-ink2">
              {p.ids.map((id) => <li key={id}><button type="button" onClick={() => setHeld(id)} className="min-h-11 w-full text-left hover:text-ink" aria-pressed={held === id}>{byId(id).emoji} {byId(id).title}</button></li>)}
            </ul>
            {held && <button type="button" onClick={() => put(i)} className={`${btn.outline} mt-2 w-full`} data-testid={`put-${i}`}>Put it here</button>}
          </div>
        ))}
        {held && <button type="button" onClick={() => put("new")} className="min-h-24 border-2 border-dashed border-ink p-3 text-[15px] text-ink hover:bg-hover" data-testid="put-new">+ Start a new pile</button>}
      </div>
      <button type="button" disabled={loose.length > 0 || piles.some((p) => !p.name.trim())} onClick={() => setEnded(true)} className={`${btn.primary} w-full disabled:opacity-50`} data-testid="sort-done">
        {loose.length > 0 ? `Sort the last ${loose.length} to finish` : piles.some((p) => !p.name.trim()) ? "Name every pile to finish" : "I'm done"}
      </button>
    </section>
  );
}

/* ---------- Part B1: same kind or different? ---------- */
function Pairs({ onDone, back }: { onDone: () => void; back: React.ReactNode }) {
  const pairs = useMemo(() => pairsFrom(SEED), []);
  const [i, setI] = useState(0);
  if (i >= pairs.length) return <Finished title="Thank you" onDone={onDone}>You compared {pairs.length} pairs. Thousands of these, from everyone, show which clips people group together, without using any names.</Finished>;
  const [a, b] = pairs[i];
  return (
    <section className="space-y-5" data-testid="lab-pairs">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-serif text-[24px] text-ink">Same kind or different?</h2>{back}</div>
      <Bar n={i} of={pairs.length} />
      <div className="grid gap-3 md:grid-cols-2"><ClipCard c={a} /><ClipCard c={b} /></div>
      <div className="flex gap-2">
        <button type="button" onClick={() => setI(i + 1)} className={choice} data-testid="pair-same">Same kind</button>
        <button type="button" onClick={() => setI(i + 1)} className={choice} data-testid="pair-different">Different</button>
      </div>
    </section>
  );
}

/* ---------- Part B2: what does it want from you? ---------- */
function Wants({ onDone, back }: { onDone: () => void; back: React.ReactNode }) {
  const clips = useMemo(() => shuffled(CLIPS, SEED + 7).slice(0, 6), []);
  const [i, setI] = useState(0);
  const [want, setWant] = useState<Want[]>([]), [truth, setTruth] = useState(""), [paid, setPaid] = useState("");
  if (i >= clips.length) return <Finished title="Thank you" onDone={onDone}>You answered for {clips.length} clips. These answers may show that the frames are really built from two or three simpler questions, which would make them easier to explain.</Finished>;
  const next = () => { setI(i + 1); setWant([]); setTruth(""); setPaid(""); };
  const tog = (w: Want) => setWant((x) => x.includes(w) ? x.filter((y) => y !== w) : x.length >= 2 ? [x[1], w] : [...x, w]);
  return (
    <section className="space-y-5" data-testid="lab-wants">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-serif text-[24px] text-ink">What does it want from you?</h2>{back}</div>
      <Bar n={i} of={clips.length} />
      <ClipCard c={clips[i]} />
      <fieldset><legend className="mb-2 text-[15px] font-medium text-ink">It wants me to… <span className="font-normal text-muted">(pick one or two)</span></legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{WANTS.map((w) => <button key={w.id} type="button" aria-pressed={want.includes(w.id)} onClick={() => tog(w.id)} className={choice} data-testid={`want-${w.id}`}>{w.words}</button>)}</div>
      </fieldset>
      <fieldset><legend className="mb-2 text-[15px] font-medium text-ink">Is it claiming to be true?</legend>
        <div className="flex gap-2">{["Yes", "No", "Partly"].map((v) => <button key={v} type="button" aria-pressed={truth === v} onClick={() => setTruth(v)} className={choice} data-testid={`true-${v}`}>{v}</button>)}</div>
      </fieldset>
      <fieldset><legend className="mb-2 text-[15px] font-medium text-ink">Did someone pay for it?</legend>
        <div className="flex gap-2">{["Yes", "No", "Can't tell"].map((v) => <button key={v} type="button" aria-pressed={paid === v} onClick={() => setPaid(v)} className={choice} data-testid={`paid-${v}`}>{v}</button>)}</div>
      </fieldset>
      <button type="button" disabled={!want.length || !truth || !paid} onClick={next} className={`${btn.primary} w-full disabled:opacity-50`} data-testid="wants-next">Next clip</button>
    </section>
  );
}

/* ---------- Part C: the frame game ---------- */
function Game({ onDone, back }: { onDone: () => void; back: React.ReactNode }) {
  const clips = useMemo(() => shuffled(CLIPS, SEED + 3).slice(0, 10), []);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<FrameId | "none" | "unsure" | null>(null);
  const [named, setNamed] = useState(""), [shown, setShown] = useState(false), [why, setWhy] = useState("");
  const [likeMost, setLikeMost] = useState(0);
  if (i >= clips.length) return <Finished title="Round finished" onDone={onDone}>
    <p>You sorted {clips.length} clips. You sorted like most people did on <strong className="text-ink" data-testid="lab-likemost">{likeMost} of {clips.length}</strong>.</p>
    <p className="mt-2 text-[14px] text-muted">Only you see this. It isn&apos;t a score: when you differ from most people, that&apos;s often the most useful answer.</p>
  </Finished>;
  const c: Clip = clips[i];
  const top = (Object.entries(c.spread) as [FrameId, number][]).sort((a, b) => b[1] - a[1])[0][0];
  const reveal = () => { setShown(true); if (pick === top) setLikeMost((n) => n + 1); };
  const next = () => { setI(i + 1); setPick(null); setNamed(""); setShown(false); setWhy(""); };
  return (
    <section className="space-y-5" data-testid="lab-game">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-serif text-[24px] text-ink">Which frame is it?</h2>{back}</div>
      <Bar n={i} of={clips.length} />
      <ClipCard c={c} />
      {!shown ? <>
        <FrameButtons picked={pick} onPick={setPick} />
        {pick === "none" && <label className="block text-[15px] font-medium text-ink">What would you call it?
          <input value={named} onChange={(e) => setNamed(e.target.value.slice(0, 40))} className="mt-1 min-h-11 w-full border border-line bg-paper px-3 text-[16px] font-normal" data-testid="lab-named" /></label>}
        <button type="button" disabled={!pick || (pick === "none" && !named.trim())} onClick={reveal} className={`${btn.primary} w-full disabled:opacity-50`} data-testid="lab-answer">See how others sorted it</button>
      </> : <div className="space-y-4 border border-line bg-sheet p-5" data-testid="lab-reveal">
        <p className="text-[15px] text-ink">You said <strong>{pick === "none" ? `none of these (“${named}”)` : pick === "unsure" ? "not sure" : FRAMES.find((f) => f.id === pick)!.name}</strong>. Here is how others sorted it <span className="text-muted">(sample figures)</span>:</p>
        <Spread spread={c.spread} mine={pick} />
        {c.borderline && <label className="block text-[14px] text-ink2">People split on this one. Why did you choose your answer? <span className="text-muted">(optional)</span>
          <input value={why} onChange={(e) => setWhy(e.target.value.slice(0, 120))} className="mt-1 min-h-11 w-full border border-line bg-paper px-3 text-[16px]" data-testid="lab-why" /></label>}
        <button type="button" onClick={next} className={`${btn.primary} w-full`} data-testid="lab-next">{i + 1 < clips.length ? "Next clip" : "Finish the round"}</button>
      </div>}
    </section>
  );
}

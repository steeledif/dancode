"use client";
// The Sorting Room (docs/frame-lab/PLAN.md §4) and the practice version for every member (§4a), from the owner's
// Claude Design canvas (4 Dec 2026). Gold answers and reasons are a DRAFT standard (not checked). Nothing is saved.
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { GOLD, LEVELS, PASS_PCT, RETAKE_WAIT, frameOrder, markGold, shuffled, topTwo, type Clip } from "@/lib/lab";
import { FRAMES, type FrameId } from "@/lib/reading";
import { SHELF } from "@/lib/cm-data";
import { btn } from "@/components/ui";
import { ClipLight, Mono, RoomScreen } from "./Clip";

type View = "course" | "lesson" | "practise" | "qualify" | "result" | "cases";
const name = (f: FrameId) => FRAMES.find((x) => x.id === f)!.name;
const BORDER = GOLD.filter((c) => c.borderline);
const caseNo = (c: Clip) => `Case ${String(11 + BORDER.indexOf(c)).padStart(3, "0")}`;
const SETS = (() => { const a = shuffled(GOLD, 77); return { practise: a.filter((_, i) => i % 2 === 0), test: a.filter((_, i) => i % 2 === 1) }; })();
const big = `${btn.primary} min-h-[52px] w-full text-[16px]`;
const ghost = `${btn.outline} min-h-[52px] w-full text-[16px]`;

/** Which frame a frame is most often mixed up with, from the sample spreads. */
function mixedWith(f: FrameId): FrameId | undefined {
  const tally: Partial<Record<FrameId, number>> = {};
  for (const c of GOLD) {
    const [a, b] = topTwo(c);
    if (a === f && b) tally[b] = (tally[b] ?? 0) + (c.spread[b] ?? 0);
    if (b === f && a) tally[a] = (tally[a] ?? 0) + (c.spread[f] ?? 0);
  }
  return (Object.entries(tally) as [FrameId, number][]).sort((x, y) => y[1] - x[1])[0]?.[0];
}

function Dot({ f, size = 10 }: { f: FrameId; size?: number }) {
  return <span aria-hidden="true" className="inline-block shrink-0 rounded-full" style={{ width: size, height: size, background: SHELF[f].colour }} />;
}

export default function SortingRoom({ gate }: { gate?: "not-invited" }) {
  const [view, setView] = useState<View>("course");
  const [lesson, setLesson] = useState(0), [read, setRead] = useState<number[]>([]);
  const [practised, setPractised] = useState(0);
  const [result, setResult] = useState<{ answers: Record<string, FrameId> } | null>(null);
  const [caseFilter, setCaseFilter] = useState<{ q: string; f: FrameId | "all" }>({ q: "", f: "all" });
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { top.current?.scrollIntoView({ block: "start" }); }, [view, lesson]);
  const go = (v: View) => setView(v);
  const course = { onClick: () => go("course"), words: "Course" };

  if (gate === "not-invited") return (
    <section className="mx-auto flex max-w-[560px] flex-col gap-5 px-4 py-12" data-testid="sr-not-invited">
      <Mono className="text-green">SORTING ROOM</Mono>
      <div className="kicker">By invitation</div>
      <h1 className="font-serif text-[40px] font-normal leading-[1.05] text-ink">The Sorting Room is by invitation.</h1>
      <p className="font-serif text-[19px] text-ink2">It&apos;s the short course that trains CM&apos;s moderators to sort posts the same way, against a shared standard.</p>
      <p className="text-[16px] text-ink2">There&apos;s nothing to apply for. The owner invites the members who sorted most reliably in the Frame Lab, a few at a time. In the meantime, anyone can practise against the same gold set.</p>
      <Link href="/reading/sorting" className={big}>Practise with the gold set</Link>
      <Link href="/" className={ghost}>Back to Best in Class</Link>
    </section>
  );

  let body: React.ReactNode;
  if (view === "lesson") {
    const f = FRAMES[lesson];
    const clear = GOLD.find((c) => c.gold === f.id && !c.borderline);
    const border = BORDER.find((c) => c.gold === f.id) ?? BORDER.find((c) => topTwo(c)[1] === f.id);
    const mix = mixedWith(f.id);
    body = (
      <RoomScreen label={`LEARN · FRAME ${lesson + 1} OF ${FRAMES.length}`} back={course} testid="sr-lesson">
        <div className="border-t-4 pt-4" style={{ borderTopColor: SHELF[f.id].colour }}>
          <h1 className="flex items-center gap-3 font-serif text-[44px] font-normal leading-none text-ink"><Dot f={f.id} size={14} />{f.name}</h1>
          <p className="mt-3 font-serif text-[19px] text-ink2">{f.what} It is meant to land in {f.lands.charAt(0).toLowerCase() + f.lands.slice(1)}</p>
          <dl className="mt-4 grid gap-2 text-[15px] sm:grid-cols-2">
            <div className="border border-line bg-card p-3"><dt className="kicker">Take it as</dt><dd className="mt-1 text-ink">{f.takeAs}</dd></div>
            <div className="border border-line bg-card p-3"><dt className="kicker">Never</dt><dd className="mt-1 text-ink">{f.never}</dd></div>
          </dl>
        </div>
        {clear && <div className="border border-line bg-card p-4" data-testid="sr-lesson-clear">
          <div className="kicker">Clearly {f.name}</div><p className="mt-1 font-serif text-[20px] text-ink">{clear.title}</p><p className="mt-1 text-[15px] text-ink2">{clear.why}</p></div>}
        {border && <div className="border border-line bg-card p-4" data-testid="sr-lesson-border">
          <div className="kicker">Borderline</div><p className="mt-1 font-serif text-[20px] text-ink">{border.title}</p>
          <p className="mt-1 text-[15px] text-ink2">Ruled <strong className="text-ink">{name(border.gold)}</strong>, not {name((topTwo(border)[1] === border.gold ? topTwo(border)[0] : topTwo(border)[1])!)}. {border.why}</p></div>}
        {mix && <p className="flex items-center gap-2 text-[15px] text-ink2">Most often mixed up with <Dot f={mix} /><strong className="text-ink">{name(mix)}</strong></p>}
        <button type="button" onClick={() => go("cases")} className={`${btn.quiet} self-start py-2`}>See the hard cases</button>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" disabled={lesson === 0} onClick={() => setLesson(lesson - 1)} className={`${ghost} disabled:opacity-40`} data-testid="sr-prev">Previous frame</button>
          {lesson + 1 < FRAMES.length
            ? <button type="button" onClick={() => { setRead((r) => [...new Set([...r, lesson])]); setLesson(lesson + 1); }} className={big} data-testid="sr-next-frame">Next frame</button>
            : <button type="button" onClick={() => { setRead((r) => [...new Set([...r, lesson])]); go("course"); }} className={big} data-testid="sr-lessons-done">Back to the course</button>}
        </div>
      </RoomScreen>
    );
  } else if (view === "practise") {
    body = <Runner key="p" clips={SETS.practise} mode="practise" back={course} onCount={setPractised} start={practised} onDone={() => go("course")} onCases={() => go("cases")} />;
  } else if (view === "qualify") {
    body = <Runner key="q" clips={SETS.test} mode="qualify" back={course} onDone={(answers) => { setResult({ answers }); go("result"); }} onCases={() => go("cases")} />;
  } else if (view === "result" && result) {
    const m = markGold(result.answers, SETS.test);
    const missed = SETS.test.filter((c) => result.answers[c.id] !== c.gold);
    body = m.passed ? (
      <RoomScreen label="SORTING ROOM · QUALIFY" testid="sr-passed">
        <h1 className="font-serif text-[44px] font-normal leading-none text-ink">You are a sorter.</h1>
        <p className="font-serif text-[19px] text-ink2">You sort the way the standard does, on clips you had never seen. That is the whole job.</p>
        <dl className="grid gap-px border border-line bg-line text-[15px]">
          {[["Matched the gold answers", `${m.right} of ${m.total} · ${m.pct}%`], ["Pass mark", `[PASS MARK, ABOUT ${PASS_PCT}%]`], ["Careful reader", "Checked once accounts are on"]].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3 bg-card px-4 py-3"><dt className="text-ink2">{k}</dt><dd className="font-medium text-ink" data-testid={k === "Matched the gold answers" ? "sr-score" : undefined}>{v}</dd></div>))}
        </dl>
        <div className="border border-line bg-card p-4"><div className="kicker">What happens next</div>
          <p className="mt-1 text-[15px] text-ink2">When the owner invites you, you will sort posts on CM. Now and then a gold clip appears in your queue, unannounced. If you drift, you get a refresher here, not a punishment.</p></div>
        <button type="button" onClick={() => go("cases")} className={big}>Open the case book</button>
        <button type="button" onClick={() => go("course")} className={ghost}>Back to the course</button>
      </RoomScreen>
    ) : (
      <RoomScreen label="SORTING ROOM · QUALIFY" testid="sr-not-passed">
        <h1 className="font-serif text-[44px] font-normal leading-none text-ink">Not this time.</h1>
        <p className="text-[16px] text-ink2">You matched <strong className="text-ink" data-testid="sr-score">{m.right} of {m.total}</strong>, which is {m.pct}%. The pass mark is [PASS MARK, ABOUT {PASS_PCT}%].</p>
        <div><div className="kicker mb-2">The clips you missed · {missed.length}</div>
          <ul className="flex flex-col gap-2">{missed.map((c) => (
            <li key={c.id} className="border border-line bg-card p-4"><p className="font-serif text-[18px] text-ink">{c.title}</p>
              <p className="mt-1 text-[15px] text-ink2">You said {result.answers[c.id] ? name(result.answers[c.id]) : "nothing"}. The gold answer is <strong className="text-ink">{name(c.gold)}</strong>. {c.why}</p></li>))}</ul></div>
        <p className="text-[15px] text-ink">You can try again in {RETAKE_WAIT}. The retake uses clips you have not seen.</p>
        <button type="button" onClick={() => go("practise")} className={big}>Go back to practice</button>
        <p className="text-center text-[14px] text-muted">A miss in practice costs nothing.</p>
      </RoomScreen>
    );
  } else if (view === "cases") {
    body = <CaseBook back={course} filter={caseFilter} setFilter={setCaseFilter} />;
  } else {
    const practiceDone = practised >= SETS.practise.length;
    const steps = [
      { n: 1, t: "Learn", line: read.length >= FRAMES.length ? "Every frame read. Go back to any lesson." : `${read.length} of ${FRAMES.length} frames read.`, go: () => { setLesson(Math.min(read.length, FRAMES.length - 1)); go("lesson"); }, open: true, id: "learn" },
      { n: 2, t: "Practise", line: `${practised} of ${SETS.practise.length} gold clips. You see the answer and the reason after each one.`, go: () => go("practise"), open: true, id: "practise" },
      { n: 3, t: "Qualify", line: `Clips you have not seen; about ${PASS_PCT}% agreement to pass.${practiceDone ? "" : " Opens when you finish practice."}`, go: () => go("qualify"), open: practiceDone, id: "qualify" },
    ];
    body = (
      <RoomScreen label="SORTING ROOM" testid="sr-course">
        <div className="kicker">By invitation · Frames version 1</div>
        <h1 className="-mt-3 font-serif text-[44px] font-normal leading-none text-ink">Learn the standard.</h1>
        <p className="font-serif text-[19px] text-ink2">You sorted reliably in the Frame Lab. CM&apos;s moderators are its sorters, and this short course is how you become one.</p>
        <p className="border border-line bg-hover px-3 py-2 text-[13px] text-ink2"><strong className="font-medium text-ink">Preview.</strong> Made-up clips and a draft standard; nothing is kept yet. <Link href="/sorting-room?as=not-invited" className="underline">See what members who aren&apos;t invited see</Link>.</p>
        <ol className="flex flex-col">
          {steps.map((s) => (
            <li key={s.n}>
              <button type="button" disabled={!s.open} onClick={s.go} data-testid={`sr-step-${s.id}`}
                className="grid w-full grid-cols-[40px_minmax(0,1fr)_20px] items-center gap-3 border-t border-line py-4 text-left disabled:opacity-60">
                <span className={`flex h-9 w-9 items-center justify-center rounded-full text-[15px] font-semibold ${s.open ? "bg-green text-paper" : "border border-line text-muted"}`}>{s.n}</span>
                <span><span className="block font-serif text-[22px] text-ink">{s.t}</span><span className="block text-[14px] text-ink2">{s.line}</span></span>
                {s.open && <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none"><path d="M7 4l6 6-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>}
              </button>
            </li>))}
        </ol>
        <div className="flex items-center justify-between gap-3 border border-line bg-card p-4 text-[14px]">
          <div><div className="kicker">Also needed to qualify</div><p className="mt-1 text-ink">&ldquo;Careful reader&rdquo; in the <Link href="/reading/practice" className="underline">Reading practice</Link></p></div>
          <span className="shrink-0 text-muted">Checked once accounts are on</span>
        </div>
        <button type="button" onClick={() => go("practise")} className={big} data-testid="sr-carry-on">{practised ? "Carry on practising" : "Start practising"}</button>
        <button type="button" onClick={() => go("cases")} className={ghost} data-testid="sr-open-cases">Open the case book</button>
      </RoomScreen>
    );
  }
  return <div ref={top} className="scroll-mt-28">{body}</div>;
}

/** Practise (gold answer and reason after each) or Qualify (results at the end). */
export function Runner({ clips, mode, back, onDone, onCases, onCount, start = 0, endless = false, label }: {
  clips: Clip[]; mode: "practise" | "qualify"; back?: { onClick: () => void; words: string }; onDone: (answers: Record<string, FrameId>) => void;
  onCases?: () => void; onCount?: (n: number) => void; start?: number; endless?: boolean; label?: string;
}) {
  const [i, setI] = useState(endless ? start : Math.min(start, clips.length - 1));
  const [pick, setPick] = useState<FrameId | null>(null), [shown, setShown] = useState(false);
  const [answers, setAnswers] = useState<Record<string, FrameId>>({});
  const [right, setRight] = useState(0);
  const c = clips[i % clips.length];
  const order = useMemo(() => frameOrder(FRAMES, c.id), [c.id]);
  const total = endless ? null : clips.length;
  const tag = label ?? (mode === "practise" ? `PRACTISE · ${total ? `${i + 1} OF ${total}` : `CLIP ${i + 1}`}` : `QUALIFY · ${i + 1} OF ${total}`);
  const answer = () => {
    if (!pick) return;
    const a = { ...answers, [c.id]: pick }; setAnswers(a);
    if (mode === "practise") { setShown(true); if (pick === c.gold) setRight((n) => n + 1); }
    else if (i + 1 >= clips.length) onDone(a); else { setI(i + 1); setPick(null); }
  };
  const next = () => {
    onCount?.(i + 1);
    if (!endless && i + 1 >= clips.length) { onDone(answers); return; }
    setI(i + 1); setPick(null); setShown(false);
  };
  return (
    <RoomScreen label={tag} back={back} testid={`sr-${mode}`}>
      {total && <div className="h-[3px] bg-line" aria-hidden="true"><div className="h-[3px] bg-green" style={{ width: `${((i + (shown ? 1 : 0)) / total) * 100}%` }} /></div>}
      {mode === "qualify" && i === 0 && !pick && <p className="text-[15px] text-ink2">Clips you haven&apos;t seen in practice. You see your result at the end. Pass mark: about {PASS_PCT}%.</p>}
      <ClipLight c={c} />
      {!shown ? <>
        <h2 className="font-serif text-[24px] font-normal text-ink">What kind of thing is this?</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {order.map((f) => (
            <button key={f.id} type="button" onClick={() => setPick(f.id)} aria-pressed={pick === f.id} data-testid={`pick-${f.id}`}
              className="flex min-h-12 items-center gap-2 rounded-[2px] border border-line bg-card px-3 text-left text-[15px] font-medium text-ink hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper">
              <Dot f={f.id} />{f.name}</button>))}
        </div>
        <button type="button" disabled={!pick} onClick={answer} className={`${big} disabled:opacity-50`} data-testid="sr-answer">{mode === "practise" ? "Check" : i + 1 < clips.length ? "Next clip" : "Finish the test"}</button>
      </> : (
        <div className="flex flex-col gap-4" data-testid="sr-feedback">
          <div className="grid grid-cols-2 gap-3">
            <div className="border-t border-line pt-2"><div className="kicker">You said</div><div className={`font-serif text-[30px] leading-tight ${pick === c.gold ? "text-green" : "text-muted"}`}>{name(pick!)}</div></div>
            <div className="border-t-2 border-green pt-2"><div className="kicker !text-green">The gold answer</div><div className="flex items-center gap-2 font-serif text-[30px] leading-tight text-green"><Dot f={c.gold} size={12} />{name(c.gold)}</div></div>
          </div>
          <div className="border border-line bg-card p-4"><div className="kicker">The reason</div><p className="mt-1 font-serif text-[19px] leading-snug text-ink">{c.why}</p>
            {c.borderline && onCases && <button type="button" onClick={onCases} className="mt-2 min-h-11 text-[14px] font-medium text-green underline underline-offset-[3px]">Read the ruling in the case book</button>}</div>
          <p className="text-[14px] text-ink2">A miss in practice costs nothing.{c.borderline ? " This one is often mixed up, which is why it's here." : ""}{endless ? ` So far: ${right} of ${i + 1} matched.` : ""}</p>
          <button type="button" onClick={next} className={big} data-testid="sr-next">{!endless && i + 1 >= clips.length ? "Back to the course" : "Next clip"}</button>
        </div>
      )}
    </RoomScreen>
  );
}

function CaseBook({ back, filter, setFilter }: { back: { onClick: () => void; words: string }; filter: { q: string; f: FrameId | "all" }; setFilter: (f: { q: string; f: FrameId | "all" }) => void }) {
  const frames = [...new Set(BORDER.map((c) => c.gold))];
  const other = (c: Clip) => { const [a, b] = topTwo(c); return (a === c.gold ? b : a)!; };
  const q = filter.q.trim().toLowerCase();
  const list = BORDER.filter((c) => (filter.f === "all" || c.gold === filter.f || other(c) === filter.f)
    && (!q || `${c.title} ${c.why} ${c.test ?? ""} ${name(c.gold)} ${name(other(c))}`.toLowerCase().includes(q)));
  return (
    <RoomScreen label="SORTING ROOM" back={back} testid="sr-cases" wide>
      <h1 className="font-serif text-[40px] font-normal leading-none text-ink">The case book</h1>
      <p className="-mt-2 text-[16px] text-ink2">Every hard case, with the ruling and why. With the gold set, this is what each frame means.</p>
      <label className="block max-w-md text-[14px] font-medium text-ink"><span className="sr-only">Search cases</span>
        <input value={filter.q} onChange={(e) => setFilter({ ...filter, q: e.target.value })} type="search" placeholder="Search cases" className="min-h-11 w-full border border-line bg-card px-3 text-[16px] font-normal" data-testid="sr-search" /></label>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by frame">
        {(["all", ...frames] as const).map((f) => (
          <button key={f} type="button" aria-pressed={filter.f === f} onClick={() => setFilter({ ...filter, f })} data-testid={`sr-filter-${f}`}
            className="flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-[14px] text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper">
            {f !== "all" && <Dot f={f} />}{f === "all" ? "All" : name(f)}</button>))}
      </div>
      {list.length === 0 && <p className="text-[15px] text-muted">No cases match that search.</p>}
      <ul className="grid gap-3 md:grid-cols-2">
        {list.map((c) => (
          <li key={c.id} className="flex flex-col gap-2 border border-line bg-card p-5" data-testid={`case-${c.id}`}>
            <div className="kicker">{caseNo(c)} · {c.title}</div>
            <h2 className="flex flex-wrap items-center gap-x-2 font-serif text-[22px] font-normal text-ink">This is <span className="inline-flex items-center gap-1.5 font-medium"><Dot f={c.gold} />{name(c.gold)}</span>, not {name(other(c))}, because…</h2>
            <p className="text-[15px] text-ink2">{c.why}</p>
            {c.test && <p className="border-l-2 border-green pl-3 text-[14px] text-ink"><span className="kicker !text-green">The test · </span>{c.test}</p>}
            <p className="text-[12px] text-muted">Draft ruling (sample) · members split {c.spread[c.gold]}% {name(c.gold)}, {c.spread[other(c)]}% {name(other(c))}</p>
          </li>))}
      </ul>
    </RoomScreen>
  );
}

/** Interpretation School → Practise: the same gold set, open to every member, no test and no end. */
export function OpenPractice() {
  const [on, setOn] = useState(false);
  const clips = useMemo(() => shuffled(GOLD, 9), []);
  if (on) return <Runner clips={clips} mode="practise" endless back={{ onClick: () => setOn(false), words: "Practise sorting" }} label="INTERPRETATION SCHOOL · PRACTISE" onDone={() => setOn(false)} />;
  const here = 0;
  return (
    <RoomScreen label="INTERPRETATION SCHOOL" testid="learn-home">
      <div className="kicker">Practise · open to every member</div>
      <h1 className="-mt-3 font-serif text-[44px] font-normal leading-none text-ink">Practise sorting.</h1>
      <p className="font-serif text-[19px] text-ink2">Sort clips against the gold set. After each one you see the gold answer and the reason. A miss in practice costs nothing.</p>
      <div className="border border-line bg-card p-4">
        <div className="kicker">Counts towards your reading level</div>
        <ol className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {LEVELS.map((l, i) => <li key={l} className={`border px-3 py-2 text-[14px] ${i === here ? "border-green bg-green text-paper" : "border-line text-ink2"}`}>{l}{i === here && <span className="block text-[12px] opacity-90">You are here</span>}</li>)}
        </ol>
        <p className="mt-2 text-[12px] text-muted">Your level is worked out once accounts are on.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="border-t-2 border-green pt-3"><div className="font-serif text-[20px] text-ink">Practise</div><p className="text-[15px] text-ink2">is open to every member. There is no test and no end.</p></div>
        <div className="border-t border-line pt-3"><div className="font-serif text-[20px] text-ink">The Sorting Room</div><p className="text-[15px] text-ink2">is by invitation. It ends in a qualifying test and leads to moderating CM.</p></div>
      </div>
      <p className="border border-line bg-hover px-3 py-2 text-[13px] text-ink2"><strong className="font-medium text-ink">Preview.</strong> Made-up clips and a draft standard; nothing is kept yet.</p>
      <button type="button" onClick={() => setOn(true)} className={big} data-testid="learn-start">Start practising</button>
    </RoomScreen>
  );
}

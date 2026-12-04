"use client";
// Reading practice (owner, 4 Dec 2026: "interpretation as a taught, graded skill"). A made-up passage; you write your
// reading first (the frame it was made as, what you'd take it as, the me test, the everyone test, the grade of one
// word), then see the standard reading and how other readers labelled it. Two marks per passage; levels grow with
// readings in line with the standard. Private, no streaks or public scores. Kept in this browser until accounts exist.
import Link from "next/link";
import { useEffect, useState } from "react";
import { count } from "@/lib/counter";
import { FRAMES, GRADES, LEVELS, PASSAGES, frameOf, gradeOf, levelFor, markReading, type FrameId, type GradeId, type Passage, type Reading } from "@/lib/reading";
import { PageTitle, btn, chipClass } from "@/components/ui";

const KEY = "bic-reading-v1";
type Saved = Record<string, Reading>;
export function useReadings() {
  const [s, setS] = useState<Saved>({});
  const [ready, setReady] = useState(false);
  useEffect(() => { try { const r = localStorage.getItem(KEY); if (r) setS(JSON.parse(r)); } catch { /* fine */ } setReady(true); }, []);
  const save = (id: string, r: Reading | null) => setS((x) => { const n = { ...x }; if (r) n[id] = r; else delete n[id]; try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* fine */ } return n; });
  return { readings: s, ready, save };
}

const Q = ({ n, children }: { n: number; children: React.ReactNode }) => (
  <div className="mb-2 flex items-baseline gap-2"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green text-xs font-medium text-paper">{n}</span><span className="font-medium">{children}</span></div>
);

function Highlight({ text, word }: { text: string; word: string }) {
  const i = text.toLowerCase().indexOf(word.toLowerCase());
  if (i < 0) return <>{text}</>;
  return <>{text.slice(0, i)}<mark className="bg-[#f3e7c4] px-0.5 text-ink">{text.slice(i, i + word.length)}</mark>{text.slice(i + word.length)}</>;
}

function Exercise({ p, done, onSave, onClose }: { p: Passage; done?: Reading; onSave: (r: Reading | null) => void; onClose: () => void }) {
  const [made, setMade] = useState<FrameId | "">(done?.made ?? "");
  const [taken, setTaken] = useState<FrameId | "">(done?.taken ?? "");
  const [me, setMe] = useState(done?.me ?? "");
  const [everyone, setEveryone] = useState<"yes" | "correction" | "">(done?.everyone ?? "");
  const [correction, setCorrection] = useState(done?.correction ?? "");
  const [grade, setGrade] = useState<GradeId | "">(done?.grade ?? "");
  const ready = made && taken && me.trim().length >= 10 && everyone && (everyone === "yes" || correction.trim().length >= 10) && grade;
  const mark = done ? markReading(p, done) : null;
  const total = Object.values(p.sample).reduce((a, b) => a + (b ?? 0), 0);
  const frameChips = (v: FrameId | "", set: (f: FrameId) => void, name: string) => (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={name}>{FRAMES.map((f) => <button key={f.id} type="button" role="radio" aria-checked={v === f.id} disabled={!!done} className={chipClass(v === f.id)} onClick={() => set(f.id)} data-testid={`${name === "Made as" ? "made" : "taken"}-${f.id}`}>{f.name}</button>)}</div>
  );
  return (
    <section className="border border-line bg-card" aria-labelledby="ex-h" data-testid="exercise">
      <div className="border-b border-line p-5 sm:p-7">
        <div className="mb-1 flex items-center justify-between gap-3"><span className="kicker">{p.kind} · made up for practice</span><button type="button" className={`${btn.quiet} text-xs`} onClick={onClose}>Back to the list</button></div>
        <h2 id="ex-h" className="mb-4 font-serif text-[26px] font-normal">{p.title}</h2>
        <blockquote className="border-l-2 border-green pl-4 font-serif text-[19px] leading-relaxed" data-testid="passage-text"><Highlight text={p.text} word={p.word} /></blockquote>
      </div>
      <div className="flex flex-col gap-6 p-5 sm:p-7">
        <div><Q n={1}>What was this made as?</Q>{frameChips(made, setMade, "Made as")}</div>
        <div><Q n={2}>What would you take it as, honestly, if you met it in daily life?</Q>{frameChips(taken, setTaken, "Taken as")}
          {made && taken && made !== taken && <p className="mt-2 text-[13px] text-sienna">These don’t match: that’s a context leak. It’s worth noticing, and fine to be honest about.</p>}</div>
        <div><Q n={3}>The me test: if you lived by this, what would follow for you?</Q>
          <textarea className="min-h-20 w-full border border-line bg-paper p-3 text-[15px]" value={me} onChange={(e) => setMe(e.target.value)} disabled={!!done} placeholder="A sentence or two" data-testid="ex-me" /></div>
        <div><Q n={4}>The everyone test: if everyone took it this way, would the world be better than it is today?</Q>
          <div className="mb-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Everyone test">
            {([["yes", "Yes"], ["correction", "A correction is needed"]] as const).map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={everyone === k} disabled={!!done} className={chipClass(everyone === k)} onClick={() => setEveryone(k)} data-testid={`ex-everyone-${k}`}>{l}</button>)}
          </div>
          {everyone === "correction" && <textarea className="min-h-16 w-full border border-line bg-paper p-3 text-[15px]" value={correction} onChange={(e) => setCorrection(e.target.value)} disabled={!!done} placeholder="What’s the correction, and why is it better for everyone?" data-testid="ex-correction" />}</div>
        <div><Q n={5}>How is the word <mark className="bg-[#f3e7c4] px-0.5">{p.word}</mark> used here?</Q>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Word grade">{GRADES.map((g) => <button key={g.id} type="button" role="radio" aria-checked={grade === g.id} disabled={!!done} title={g.line} className={chipClass(grade === g.id)} onClick={() => setGrade(g.id)} data-testid={`ex-grade-${g.id}`}>{g.name}</button>)}</div></div>

        {!done ? (
          <div className="flex flex-wrap items-center gap-4 border-t border-line pt-5">
            <button type="button" className={btn.primary} disabled={!ready} onClick={() => { onSave({ made: made as FrameId, taken: taken as FrameId, me, everyone: everyone as "yes" | "correction", correction, grade: grade as GradeId, at: new Date().toISOString().slice(0, 10) }); count("answer", { kind: "reading" }); }} data-testid="ex-submit">See the standard reading</button>
            {!ready && <span className="text-[13px] text-muted">Answer all five first. Writing your own reading before you see ours is the point.</span>}
          </div>
        ) : mark && (
          <div className="flex flex-col gap-5 border-t border-line pt-5" data-testid="ex-result">
            <div className="flex flex-wrap gap-3">
              <span className={`rounded-full px-3 py-1 text-sm ${mark.frame ? "bg-wash text-green" : "bg-[#f6e3dc] text-sienna"}`} data-testid="mark-frame">{mark.frame ? "✓ Frame matches the standard" : `Frame: the standard says ${frameOf(p.made).name}`}</span>
              <span className={`rounded-full px-3 py-1 text-sm ${mark.word ? "bg-wash text-green" : "bg-[#f6e3dc] text-sienna"}`} data-testid="mark-word">{mark.word ? "✓ Word grade in line" : `Word: the standard says ${gradeOf(p.wordGrade).name}`}</span>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="border border-line bg-paper p-4"><div className="kicker mb-2">Your reading</div>
                <p className="text-[14px]"><strong className="font-medium">Made as:</strong> {frameOf(done.made).name}. <strong className="font-medium">Taken as:</strong> {frameOf(done.taken).name}.</p>
                <p className="mt-1 text-[14px]"><strong className="font-medium">Me:</strong> {done.me}</p>
                <p className="mt-1 text-[14px]"><strong className="font-medium">Everyone:</strong> {done.everyone === "yes" ? "Yes." : `A correction: ${done.correction}`}</p>
                <p className="mt-1 text-[14px]"><strong className="font-medium">“{p.word}”:</strong> {gradeOf(done.grade).name}.</p></div>
              <div className="border border-green bg-wash p-4"><div className="kicker mb-2 !text-green">The standard reading</div>
                <p className="text-[14px]"><strong className="font-medium">Frame:</strong> {p.standard.frame}</p>
                <p className="mt-1 text-[14px]"><strong className="font-medium">The word:</strong> {p.standard.word}</p>
                <p className="mt-1 text-[14px]"><strong className="font-medium">Me:</strong> {p.standard.me}</p>
                <p className="mt-1 text-[14px]"><strong className="font-medium">Everyone:</strong> {p.standard.everyone}</p></div>
            </div>
            <div>
              <div className="kicker mb-2">How readers labelled it <span className="normal-case tracking-normal text-muted">(sample figures until accounts arrive)</span></div>
              <ul className="flex flex-col gap-1.5" data-testid="ex-sample">
                {Object.entries(p.sample).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0)).map(([f, n]) => (
                  <li key={f} className="grid grid-cols-[96px_minmax(0,1fr)_44px] items-center gap-2 text-[13px]"><span>{frameOf(f as FrameId).name}</span>
                    <span className="h-2.5 bg-line"><span className="block h-full" style={{ width: `${Math.round(((n ?? 0) / total) * 100)}%`, background: f === p.made ? "#1B4332" : "#9a9a92" }} /></span><span className="text-right text-muted">{Math.round(((n ?? 0) / total) * 100)}%</span></li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-4"><button type="button" className={btn.outline} onClick={onClose} data-testid="ex-next">Choose another passage</button><button type="button" className={`${btn.quiet}`} onClick={() => onSave(null)}>Read this one again</button></div>
          </div>
        )}
      </div>
    </section>
  );
}

export default function PracticeView() {
  const { readings, ready, save } = useReadings();
  const [open, setOpen] = useState<string | null>(null);
  const good = PASSAGES.filter((p) => readings[p.id] && markReading(p, readings[p.id]).score === 2).length;
  const level = levelFor(good);
  const next = LEVELS[LEVELS.indexOf(level) + 1];
  const p = PASSAGES.find((x) => x.id === open);
  return (
    <main className="mx-auto max-w-[860px] px-4 pb-24 pt-12 sm:px-8">
      <PageTitle kicker="Stewardship of words" title="Reading practice">Reading is a skill you can learn, like arithmetic. Read a passage, write your own reading first, then compare it with the standard. It’s private: no streaks, no scores anyone else sees.</PageTitle>
      <section className="mb-8 flex flex-col gap-3 border border-line bg-card p-5 sm:flex-row sm:items-center sm:justify-between" data-testid="reading-level">
        <div><div className="kicker mb-1">Your level</div><div className="font-serif text-2xl" data-testid="level-name">{ready ? level.name : "…"}</div><p className="text-[14px] text-ink2">{level.line}</p></div>
        <div className="text-[14px] text-ink2 sm:text-right"><div><strong className="font-medium text-ink">{good}</strong> of {PASSAGES.length} read in line with the standard</div>{next && <div className="text-muted">{next.from - good} more for {next.name}</div>}</div>
      </section>
      {p ? <Exercise key={p.id} p={p} done={readings[p.id]} onSave={(r) => save(p.id, r)} onClose={() => setOpen(null)} /> : (
        <>
          <ul className="grid gap-3 sm:grid-cols-2" data-testid="passages">
            {PASSAGES.map((x) => { const r = readings[x.id]; const m = r ? markReading(x, r) : null; return (
              <li key={x.id}><button type="button" onClick={() => { setOpen(x.id); window.scrollTo({ top: 0 }); }} className="flex h-full w-full flex-col gap-1 border border-line bg-card p-5 text-left hover:border-ink" data-testid={`passage-${x.id}`}>
                <span className="kicker">{x.kind}</span><span className="font-serif text-xl">{x.title}</span>
                <span className="line-clamp-2 text-[14px] text-ink2">{x.text}</span>
                <span className="mt-1 text-[13px] text-muted">{!m ? "Not read yet" : m.score === 2 ? "✓ Read in line with the standard" : `Read · ${m.score} of 2 in line`}</span>
              </button></li>
            ); })}
          </ul>
          <p className="mt-8 text-[14px] text-ink2">New to this? Read <Link href="/reading" className="text-green underline underline-offset-4">How to read anything</Link> first. Every passage here is made up for practice; none is by a real person.</p>
        </>
      )}
    </main>
  );
}

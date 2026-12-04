"use client";
// The Frame Lab (docs/frame-lab/PLAN.md §3), built from the owner's Claude Design canvas (4 Dec 2026). Preview: made-up
// clips, kept only while this page is open. The reveal waits for the end of a round, so people sort on their own first.
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CLIPS, LAB_OPEN, MIN_SORTS, WANTS, frameOrder, pairsFrom, shuffled, topTwo, type Clip, type Want } from "@/lib/lab";
import { FRAMES, type FrameId } from "@/lib/reading";
import { btn } from "@/components/ui";
import { ClipView, LabScreen, Mono, chip, ghostBtn, limeBtn, paperBtn, quietLink, L } from "./Clip";

type Step = "consent" | "home" | "piles" | "pairs" | "wants" | "game" | "reveal" | "finished";
type Answer = FrameId | "none" | "unsure";
const SEED = 20261204;
const PAIRS = pairsFrom(SEED);
const WANT_CLIPS = shuffled(CLIPS.filter((c) => !c.gone), SEED + 7).slice(0, 6);
const PILE_CLIPS = shuffled(CLIPS.filter((c) => !c.gone), SEED).slice(0, 10);
const ROUND = 10;
const nameOf = (a: Answer, named?: string) => a === "none" ? `None of these fit${named ? ` (“${named}”)` : ""}` : a === "unsure" ? "Not sure" : FRAMES.find((f) => f.id === a)!.name;

export default function LabApp({ gate, closed = false }: { gate?: "signed-out" | "under-18"; closed?: boolean }) {
  const [step, setStep] = useState<Step>("consent");
  const [pairsAt, setPairsAt] = useState(0), [wantsAt, setWantsAt] = useState(0), [pilesDone, setPilesDone] = useState(false);
  const [sorted, setSorted] = useState<{ id: string; a: Answer }[]>([]);   // every frame-game answer this visit
  const [hidden, setHidden] = useState<string[]>([]);                      // reported clips: never shown again
  const [round, setRound] = useState<{ id: string; a: Answer; named?: string }[]>([]);
  const [deleted, setDeleted] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { top.current?.scrollIntoView({ block: "start" }); }, [step]);

  if (gate === "signed-out") return <Gate kicker="For Best in Class members" title="Help decide what things are." testid="lab-signed-out"
    text={["The Frame Lab is where members sort short clips, so the kinds of thing CM uses come from how people actually see them.", "It takes about two minutes a round. It's for members aged 18 or over, and your answers are used without your name."]}
    links={[{ href: "/account?next=/lab", words: "Sign in", main: true }, { href: "/account?new=1", words: "Create your free account" }]} />;
  if (gate === "under-18") return <Gate kicker="Adults only" title="The Frame Lab is for adults." testid="lab-under-18"
    text={["You need to be 18 or over to take part, because the answers are used as research.", "There's plenty here for you. The Reading practice uses short written passages to practise the same skill, and it's open to every member."]}
    links={[{ href: "/reading/practice", words: "Go to the Reading practice", main: true }, { href: "/", words: "Back to Best in Class" }]} />;
  if (!LAB_OPEN || closed) return <Gate kicker="Frame Lab · closed" title="The frames are settled. Thank you for helping." testid="lab-closed"
    text={["Frames version 1 came from how members like you sorted real clips. The Frame Lab is closed now, and what you gave it is in the result."]}
    links={[{ href: "/reading/sorting", words: "Practise with the settled frames", main: true }]} />;

  const unseen = CLIPS.filter((c) => !sorted.some((s) => s.id === c.id) && !hidden.includes(c.id));
  const wrap = (el: React.ReactNode) => <div ref={top} className="scroll-mt-28">{el}</div>;

  if (step === "consent") return wrap(<Consent onStart={() => setStep("home")} />);
  if (step === "piles") return wrap(<Piles onDone={() => { setPilesDone(true); setStep("home"); }} onStop={() => setStep("home")} />);
  if (step === "pairs") return wrap(<Pairs at={pairsAt} setAt={setPairsAt} onStop={() => setStep("home")} />);
  if (step === "wants") return wrap(<Wants at={wantsAt} setAt={setWantsAt} onStop={() => setStep("home")} />);
  if (step === "game") return wrap(<Game clips={unseen} onStop={() => setStep("home")}
    onReport={(id) => setHidden((h) => [...h, id])}
    onDone={(r) => { setRound(r); setSorted((s) => [...s, ...r]); setStep(r.length ? "reveal" : "home"); }} />);
  if (step === "reveal") return wrap(<Reveal round={round} onFinish={() => setStep("finished")} />);
  if (step === "finished") return wrap(<Finished sorted={sorted} deleted={deleted} more={unseen.filter((c) => !c.gone).length > 0}
    onHome={() => setStep("home")} onAgain={() => setStep("game")}
    onDelete={() => { setSorted([]); setRound([]); setPairsAt(0); setWantsAt(0); setPilesDone(false); setDeleted(true); }} />);

  // Home: four ways to sort, each keeping its own place.
  const gameLeft = unseen.filter((c) => !c.gone).length;
  const parts: { id: Step; title: string; line: string; time: string; where: string; state: "new" | "part" | "done"; note?: string }[] = [
    { id: "piles", title: "Make your own piles", line: "Put clips into piles and name them.", time: "about 5 minutes · once", where: "", state: pilesDone ? "done" : "new", note: "Do this one first, before you see our frames." },
    { id: "pairs", title: "Same kind or different?", line: "Two clips, one tap.", time: "about 2 minutes", where: `${pairsAt} of ${PAIRS.length} pairs`, state: pairsAt >= PAIRS.length ? "done" : pairsAt ? "part" : "new" },
    { id: "wants", title: "What does it want from you?", line: "A few one-tap questions about a clip.", time: "about 2 minutes", where: `${wantsAt} of ${WANT_CLIPS.length} clips`, state: wantsAt >= WANT_CLIPS.length ? "done" : wantsAt ? "part" : "new" },
    { id: "game", title: "The frame game", line: "Pick the kind of thing each clip is.", time: "about 2 minutes", where: `${sorted.length} clips sorted`, state: gameLeft ? (sorted.length ? "part" : "new") : "done", note: pilesDone ? undefined : "After the piles" },
  ];
  const open = (p: Step) => {
    if (p === "pairs" && pairsAt >= PAIRS.length) setPairsAt(0);
    if (p === "wants" && wantsAt >= WANT_CLIPS.length) setWantsAt(0);
    setStep(p);
  };
  return wrap(
    <LabScreen label="FRAME LAB" testid="lab-home" onStop={() => { window.location.href = "/"; }} stopWord="Leave">
      <h1 className="font-serif text-[34px] font-normal leading-[1.08] sm:text-[44px]">Four ways to sort.</h1>
      <p className={`-mt-2 text-[15px] ${L.soft}`}>Do as much or as little as you like. Each part keeps its own place. This is a preview: the clips are made up, and nothing is kept after you leave.</p>
      {deleted && <p role="status" className="border border-[#6E6D68] px-3 py-2 text-[14px]" data-testid="lab-deleted">Your answers have been deleted.</p>}
      <ol className="grid gap-3 md:grid-cols-2">
        {parts.map((p, i) => (
          <li key={p.id} className={`flex flex-col gap-2 border p-4 ${i === 0 && !pilesDone ? "border-[#D9F26B]" : "border-[#3A3B35]"}`} data-testid={`lab-part-${p.id}`}>
            {p.note && <span className={`text-[12px] font-medium ${i === 0 ? "text-[#D9F26B]" : L.faint}`}>{p.note}</span>}
            <h2 className="font-serif text-[22px] font-normal">{p.title}</h2>
            <p className={`text-[14px] ${L.soft}`}>{p.line}</p>
            <p className={`text-[13px] ${L.faint}`}>{p.time}{p.where ? ` · ${p.where}` : ""}</p>
            <button type="button" onClick={() => open(p.id)} className={`mt-auto ${p.state === "done" ? ghostBtn : i === 0 && !pilesDone ? limeBtn : paperBtn}`} data-testid={`lab-open-${p.id}`}>
              {p.state === "done" ? (p.id === "game" ? "Done · no clips left" : "✓ Done · do it again") : p.state === "part" ? "Carry on" : "Start"}
            </button>
          </li>
        ))}
      </ol>
    </LabScreen>,
  );
}

/* ---------- Gates (light Best in Class pages) ---------- */
function Gate({ kicker, title, text, links, testid }: { kicker: string; title: string; text: string[]; links: { href: string; words: string; main?: boolean }[]; testid: string }) {
  return (
    <section className="mx-auto flex max-w-[560px] flex-col gap-5 px-4 py-12" data-testid={testid}>
      <div className="flex items-center justify-between"><span className="text-[12px] font-semibold tracking-[0.2em]">BEST IN CLASS</span><Badge /></div>
      <div className="kicker">{kicker}</div>
      <h1 className="font-serif text-[40px] font-normal leading-[1.05] text-ink">{title}</h1>
      {text.map((t) => <p key={t} className="font-serif text-[19px] leading-[1.45] text-ink2">{t}</p>)}
      <div className="flex flex-col gap-2">{links.map((l) => <Link key={l.href} href={l.href} className={l.main ? `${btn.primary} min-h-[52px] text-[16px]` : `${btn.outline} min-h-[52px] text-[16px]`}>{l.words}</Link>)}</div>
    </section>
  );
}
function Badge() { return <span className="inline-flex items-center gap-2 bg-green px-2.5 py-1.5"><Mono dot className="text-[#D9F26B]">FRAME LAB</Mono></span>; }

/* ---------- Welcome and consent (light) ---------- */
function Consent({ onStart }: { onStart: () => void }) {
  const [adult, setAdult] = useState(false), [agree, setAgree] = useState(false);
  const rows = [["Two minutes", "A round is about 10 clips. A clip pops up, you tap, the next one slides in."], ["Anonymous", "Your answers are used without your name, and only to design CM."], ["Yours to stop", "Stop any time. Delete your answers any time."]];
  return (
    <section className="mx-auto flex max-w-[560px] flex-col gap-6 px-4 py-10" data-testid="lab-start">
      <div className="flex items-center justify-between"><span className="text-[12px] font-semibold tracking-[0.2em]">BEST IN CLASS</span><Badge /></div>
      <div className="flex flex-col gap-4">
        <div className="kicker">Before CM opens</div>
        <h1 className="font-serif text-[40px] font-normal leading-[1.04] tracking-[-0.02em] text-ink sm:text-[48px]">Help decide what things are.</h1>
        <p className="font-serif text-[19px] leading-[1.45] text-ink2">CM will sort every post into a kind of thing, called a frame. We want the frames to come from how people actually sort things, so we are asking you.</p>
        <dl>{rows.map(([k, v], i) => (
          <div key={k} className={`grid grid-cols-[112px_minmax(0,1fr)] gap-3 border-t py-3 ${i === 0 ? "border-ink" : "border-line"} ${i === 2 ? "border-b border-b-line" : ""}`}>
            <dt className="text-[14px] font-semibold text-ink">{k}</dt><dd className="text-[14px] text-ink2">{v}</dd></div>))}
        </dl>
        <p className="border border-line bg-hover px-3 py-2 text-[13px] text-ink2" data-testid="lab-preview"><strong className="font-medium text-ink">Preview.</strong> The clips are made up, and nothing you do here is kept yet.</p>
      </div>
      <div className="flex flex-col gap-3">
        <label className="flex min-h-11 items-start gap-3 text-[15px] text-ink"><input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} className="mt-0.5 h-[22px] w-[22px] shrink-0 accent-[#1B4332]" data-testid="lab-adult" />I&apos;m 18 or over.</label>
        <label className="flex min-h-11 items-start gap-3 text-[15px] text-ink"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-[22px] w-[22px] shrink-0 accent-[#1B4332]" data-testid="lab-agree" />I&apos;m happy for my answers to be used, without my name, to design CM.</label>
        <button type="button" disabled={!adult || !agree} onClick={onStart} className={`${btn.primary} min-h-[52px] text-[16px] disabled:opacity-50`} data-testid="lab-begin">Start</button>
        {(!adult || !agree) && <p className="text-center text-[13px] text-muted">Tick both boxes to start.</p>}
        <Link href="/" className={`${btn.quiet} self-center py-3`}>Not now</Link>
      </div>
    </section>
  );
}

/* ---------- Report a clip (shared by every part) ---------- */
function Report({ c, label, count, onSent, onBack }: { c: Clip; label: string; count?: string; onSent: () => void; onBack: () => void }) {
  const [why, setWhy] = useState(""), [more, setMore] = useState(""), [sent, setSent] = useState(false);
  return (
    <LabScreen label={label} count={count} testid="lab-report-screen">
      <p className={`font-mono text-[12px] ${L.faint}`}>{c.title}</p>
      {!sent ? <>
        <h1 className="font-serif text-[30px] font-normal">Report this clip</h1>
        <fieldset className="flex flex-col gap-2"><legend className="mb-2 text-[15px]">What is wrong with it?</legend>
          {["It is offensive", "It is illegal", "It is dangerous", "It won't play"].map((r) => (
            <label key={r} className="flex min-h-12 items-center gap-3 border border-[#6E6D68] px-3 text-[15px] has-[:checked]:border-[#D9F26B]">
              <input type="radio" name="why" checked={why === r} onChange={() => setWhy(r)} className="h-5 w-5 accent-[#D9F26B]" data-testid={`report-${r.split(" ").pop()}`} />{r}</label>))}
        </fieldset>
        <label className={`flex flex-col gap-1.5 text-[13px] ${L.soft}`}>Anything to add? (optional)
          <textarea value={more} onChange={(e) => setMore(e.target.value.slice(0, 300))} rows={3} className="rounded-[2px] border border-[#6E6D68] bg-transparent p-3 text-[16px] text-[#F8F7F4]" /></label>
        <button type="button" disabled={!why} onClick={() => setSent(true)} className={limeBtn} data-testid="report-send">Send report</button>
        <button type="button" onClick={onBack} className={quietLink}>Back to the clip</button>
      </> : <>
        <h1 className="font-serif text-[30px] font-normal" data-testid="report-thanks">Thank you. The owner will look at this clip.</h1>
        <p className={L.soft}>You won&apos;t be shown it again. It doesn&apos;t count towards your round.</p>
        <button type="button" onClick={onSent} className={limeBtn} data-testid="report-carry-on">Carry on sorting</button>
      </>}
    </LabScreen>
  );
}

/* ---------- Part A: make your own piles (tap to pick up, tap to put down) ---------- */
function Piles({ onDone, onStop }: { onDone: () => void; onStop: () => void }) {
  const [piles, setPiles] = useState<{ name: string; ids: string[] }[]>([]);
  const [held, setHeld] = useState<string | null>(null), [watching, setWatching] = useState<Clip | null>(null), [thanks, setThanks] = useState(false);
  const placed = new Set(piles.flatMap((p) => p.ids));
  const loose = PILE_CLIPS.filter((c) => !placed.has(c.id));
  const byId = (id: string) => PILE_CLIPS.find((c) => c.id === id)!;
  const put = (i: number | "new" | "back") => {
    if (!held) return;
    setPiles((ps) => {
      const out = ps.map((p) => ({ ...p, ids: p.ids.filter((x) => x !== held) }));
      if (i === "new") out.push({ name: "", ids: [held] }); else if (i !== "back") out[i].ids.push(held);
      return out.filter((p) => p.ids.length);
    });
    setHeld(null);
  };
  const unnamed = piles.filter((p) => !p.name.trim()).length;
  const left = [loose.length ? `sort ${loose.length} clip${loose.length > 1 ? "s" : ""}` : "", unnamed ? `name ${unnamed} pile${unnamed > 1 ? "s" : ""}` : ""].filter(Boolean).join(" and ");
  if (thanks) return (
    <LabScreen label="PILES" testid="lab-piles-done">
      <h1 className="font-serif text-[34px] font-normal">Thank you.</h1>
      <p className={L.soft}>You made {piles.length} piles. Everyone&apos;s piles and pile names are put together to show the kinds of thing people tell apart on their own, before they see our frames.</p>
      <button type="button" onClick={onDone} className={limeBtn} data-testid="lab-piles-home">Back to the Frame Lab</button>
    </LabScreen>
  );
  if (watching) return (
    <LabScreen label="PILES" count="Watching a clip" testid="lab-watch">
      <ClipView c={watching} />
      <button type="button" onClick={() => setWatching(null)} className={paperBtn} data-testid="lab-watch-close">Back to the piles</button>
    </LabScreen>
  );
  const tile = (c: Clip, inPile = false) => (
    <button key={c.id} type="button" onClick={() => setHeld(held === c.id ? null : c.id)} aria-pressed={held === c.id} data-testid={`hold-${c.id}`}
      aria-label={`${held === c.id ? "Holding" : "Pick up"}: ${c.title}`}
      className={`flex min-h-12 items-center gap-2 border p-2 text-left text-[13px] leading-snug ${inPile ? "border-[#3A3B35] bg-[#1F201C]" : "border-[#3A3B35] bg-[#23241F]"} aria-pressed:border-[#D9F26B] aria-pressed:outline aria-pressed:outline-2 aria-pressed:outline-[#D9F26B]`}>
      <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#FFFEFB] text-[18px]">{c.emoji}</span><span>{c.title}</span>
    </button>
  );
  return (
    <LabScreen label="PILES" count={`${PILE_CLIPS.length - loose.length} of ${PILE_CLIPS.length} sorted`} n={PILE_CLIPS.length - loose.length} of={PILE_CLIPS.length} onStop={onStop} testid="lab-sort">
      <div>
        <h1 className="font-serif text-[26px] font-normal leading-tight">Put these into piles that feel like the same kind of thing.</h1>
        <p className={`mt-1 text-[14px] ${L.soft}`}>Tap a clip to pick it up, then tap a pile. Make as many piles as you like, and give each one a name in a few words.</p>
      </div>
      {loose.length > 0 && <div>
        <h2 className={`mb-2 text-[11px] font-medium uppercase tracking-[0.14em] ${L.faint}`}>Still to sort · {loose.length}</h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{loose.map((c) => tile(c))}</div>
      </div>}
      <div>
        <h2 className={`mb-2 text-[11px] font-medium uppercase tracking-[0.14em] ${L.faint}`}>Your piles</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {piles.map((p, i) => (
            <div key={i} className="flex flex-col gap-2 border border-[#3A3B35] bg-[#1A1B17] p-3" data-testid={`pile-${i}`}>
              <label className={`flex flex-col gap-1 text-[11px] ${L.faint}`}>Pile name
                <input value={p.name} onChange={(e) => setPiles((ps) => ps.map((x, j) => j === i ? { ...x, name: e.target.value.slice(0, 40) } : x))} placeholder="Name this pile"
                  className="min-h-11 border-0 border-b border-[#F8F7F4] bg-transparent font-serif text-[19px] text-[#F8F7F4] placeholder:text-[#7D7B74]" data-testid={`pile-name-${i}`} /></label>
              <div className="flex flex-col gap-1.5">{p.ids.map((id) => tile(byId(id), true))}</div>
              {held && !p.ids.includes(held) && <button type="button" onClick={() => put(i)} className={ghostBtn} data-testid={`put-${i}`}>Put it here</button>}
            </div>
          ))}
          {held && <button type="button" onClick={() => put("new")} className="min-h-[88px] border border-dashed border-[#A9A79F] text-[15px] text-[#F8F7F4] hover:border-[#D9F26B]" data-testid="put-new">Start a new pile</button>}
        </div>
      </div>
      {held && (
        <div className="sticky bottom-3 z-10 flex flex-wrap items-center gap-2 border border-[#D9F26B] bg-[#141512] p-3" data-testid="lab-holding">
          <span className="min-w-0 flex-1 text-[14px]"><span className={L.faint}>Holding: </span>{byId(held).title}</span>
          <button type="button" onClick={() => setWatching(byId(held))} className="min-h-11 border border-[#6E6D68] px-3 text-[14px]" data-testid="lab-watch-it">Watch it</button>
          {placed.has(held) && <button type="button" onClick={() => put("back")} className="min-h-11 border border-[#6E6D68] px-3 text-[14px]" data-testid="lab-put-back">Put it back</button>}
          <button type="button" onClick={() => setHeld(null)} className="min-h-11 px-3 text-[14px] text-[#CFCDC6]">Let go</button>
        </div>
      )}
      <div className="mt-auto flex flex-col gap-2">
        <button type="button" disabled={!!left || !piles.length} onClick={() => setThanks(true)} className={limeBtn} data-testid="sort-done">Done with piles</button>
        {left && <p className={`text-center text-[13px] ${L.soft}`} data-testid="sort-left">Still to do: {left}.</p>}
      </div>
    </LabScreen>
  );
}

/* ---------- Part B1: same kind or different? ---------- */
function Pairs({ at, setAt, onStop }: { at: number; setAt: (n: number) => void; onStop: () => void }) {
  const [report, setReport] = useState<Clip | null>(null);
  if (at >= PAIRS.length) return <PartDone label="SAME OR DIFFERENT" text={`You compared ${PAIRS.length} pairs. Thousands of these, from everyone, show which clips people group together without using any names.`} onHome={onStop} />;
  const [a, b] = PAIRS[at];
  const count = `${at + 1} of ${PAIRS.length} pairs`;
  if (report) return <Report c={report} label="SAME OR DIFFERENT" count={count} onBack={() => setReport(null)} onSent={() => { setReport(null); setAt(at + 1); }} />;
  return (
    <LabScreen label="SAME OR DIFFERENT" count={count} n={at} of={PAIRS.length} onStop={onStop} testid="lab-pairs">
      <div className="grid gap-3 md:grid-cols-2"><ClipView c={a} compact label="A" onReport={() => setReport(a)} /><ClipView c={b} compact label="B" onReport={() => setReport(b)} /></div>
      <h1 className="text-center font-serif text-[26px] font-normal">Same kind of thing, or different?</h1>
      <div className="grid grid-cols-2 gap-2.5">
        <button type="button" onClick={() => setAt(at + 1)} className={`${paperBtn} min-h-16 text-[17px]`} data-testid="pair-same">Same kind</button>
        <button type="button" onClick={() => setAt(at + 1)} className={`${paperBtn} min-h-16 text-[17px]`} data-testid="pair-different">Different</button>
      </div>
      <button type="button" onClick={() => setAt(at + 1)} className={quietLink} data-testid="pair-unsure">Not sure</button>
    </LabScreen>
  );
}

/* ---------- Part B2: what does it want from you? ---------- */
function Wants({ at, setAt, onStop }: { at: number; setAt: (n: number) => void; onStop: () => void }) {
  const [want, setWant] = useState<Want[]>([]), [truth, setTruth] = useState(""), [paid, setPaid] = useState(""), [report, setReport] = useState(false);
  if (at >= WANT_CLIPS.length) return <PartDone label="WHAT IT WANTS" text={`You answered for ${WANT_CLIPS.length} clips. These answers may show that the frames are really built from a few simpler questions, which would make them easier to explain.`} onHome={onStop} />;
  const c = WANT_CLIPS[at], count = `${at + 1} of ${WANT_CLIPS.length} clips`;
  const next = () => { setAt(at + 1); setWant([]); setTruth(""); setPaid(""); setReport(false); };
  if (report) return <Report c={c} label="WHAT IT WANTS" count={count} onBack={() => setReport(false)} onSent={next} />;
  const tog = (w: Want) => setWant((x) => x.includes(w) ? x.filter((y) => y !== w) : x.length >= 2 ? [x[1], w] : [...x, w]);
  const row = (q: string, opts: string[], v: string, set: (s: string) => void, id: string) => (
    <fieldset className="flex flex-col gap-2"><legend className="mb-2 font-serif text-[22px]">{q}</legend>
      <div className="grid grid-cols-3 gap-2">{opts.map((o) => <button key={o} type="button" aria-pressed={v === o} onClick={() => set(o)} className={chip} data-testid={`${id}-${o}`}>{o}</button>)}</div>
    </fieldset>
  );
  return (
    <LabScreen label="WHAT IT WANTS" count={count} n={at} of={WANT_CLIPS.length} onStop={onStop} testid="lab-wants">
      <ClipView c={c} onReport={() => setReport(true)} />
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 flex w-full items-baseline justify-between gap-2"><span className="font-serif text-[22px]">It wants me to…</span> <span className={`text-[12px] ${L.faint}`}>pick one or two</span></legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{WANTS.map((w) => <button key={w.id} type="button" aria-pressed={want.includes(w.id)} onClick={() => tog(w.id)} className={chip} data-testid={`want-${w.id}`}>{w.words}</button>)}</div>
      </fieldset>
      {row("Is it claiming to be true?", ["Yes", "No", "Partly"], truth, setTruth, "true")}
      {row("Did someone pay for it?", ["Yes", "No", "Can't tell"], paid, setPaid, "paid")}
      <button type="button" disabled={!want.length || !truth || !paid} onClick={next} className={`${paperBtn} mt-auto`} data-testid="wants-next">Next clip</button>
    </LabScreen>
  );
}

function PartDone({ label, text, onHome }: { label: string; text: string; onHome: () => void }) {
  return (
    <LabScreen label={label} testid="lab-part-done">
      <h1 className="font-serif text-[34px] font-normal">Thank you.</h1>
      <p className={L.soft}>{text}</p>
      <button type="button" onClick={onHome} className={limeBtn} data-testid="lab-part-home">Back to the Frame Lab</button>
    </LabScreen>
  );
}

/* ---------- Part C: the frame game ---------- */
function Game({ clips, onStop, onDone, onReport }: { clips: Clip[]; onStop: () => void; onDone: (r: { id: string; a: Answer; named?: string }[]) => void; onReport: (id: string) => void }) {
  // A round: up to 10 clips that can be sorted, plus any taken-down ones met on the way (they don't count).
  const list = useMemo(() => {
    const ok = shuffled(clips.filter((c) => !c.gone), SEED + clips.length).slice(0, ROUND);
    const gone = clips.filter((c) => c.gone);
    return gone.length && ok.length > 5 ? [...ok.slice(0, 5), ...gone, ...ok.slice(5)] : ok;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const total = list.filter((c) => !c.gone).length;
  const [i, setI] = useState(0);
  const [stage, setStage] = useState<"load" | "pick" | "name" | "got" | "report">("load");
  const [named, setNamed] = useState(""), [why, setWhy] = useState("");
  const [answers, setAnswers] = useState<{ id: string; a: Answer; named?: string }[]>([]);
  useEffect(() => { if (stage !== "load") return; const t = setTimeout(() => setStage("pick"), 350); return () => clearTimeout(t); }, [stage, i]);
  if (!total) return (
    <LabScreen label="FRAME LAB" testid="lab-empty">
      <h1 className="font-serif text-[34px] font-normal">No clips to sort right now.</h1>
      <p className="font-serif text-[20px]">Thank you, come back soon.</p>
      <p className={L.soft}>You have sorted everything that is ready. More clips are added as the owner finds them.</p>
      <button type="button" onClick={onStop} className={limeBtn} data-testid="lab-empty-home">Back to the Frame Lab</button>
    </LabScreen>
  );
  const c = list[i];
  const done = answers.length;
  const count = `${Math.min(done + 1, total)} of ${total} clips`;
  const next = (add?: { id: string; a: Answer; named?: string }) => {
    const all = add ? [...answers, add] : answers;
    setAnswers(all); setNamed(""); setWhy("");
    if (i + 1 >= list.length) onDone(all); else { setI(i + 1); setStage("load"); }
  };
  const pick = (a: Answer) => { setAnswers((x) => [...x, { id: c.id, a, named: a === "none" ? named.trim() : undefined }]); setStage("got"); };
  const after = () => { setNamed(""); setWhy(""); if (i + 1 >= list.length) onDone(answers); else { setI(i + 1); setStage("load"); } };

  if (stage === "load") return <LabScreen label="FRAME GAME" count={count} n={done} of={total} onStop={onStop} testid="lab-loading"><p className={`m-auto ${L.soft}`} role="status">Loading the next clip…</p></LabScreen>;
  if (c.gone) return (
    <LabScreen label="FRAME GAME" count={count} n={done} of={total} onStop={onStop} testid="lab-clip-gone">
      <div className="stripes h-48" aria-hidden="true" />
      <h1 className="font-serif text-[28px] font-normal">This clip isn&apos;t available any more.</h1>
      <p className={L.soft}>It has been taken down where it was hosted. It doesn&apos;t count towards your round.</p>
      <button type="button" onClick={() => { onReport(c.id); next(); }} className={limeBtn} data-testid="lab-skip">Skip it</button>
    </LabScreen>
  );
  if (stage === "report") return <Report c={c} label="FRAME GAME" count={count} onBack={() => setStage("pick")} onSent={() => { onReport(c.id); next(); }} />;
  if (stage === "got") return (
    <LabScreen label="FRAME GAME" count={`${done} of ${total} clips`} n={done} of={total} onStop={onStop} testid="lab-got-it">
      <h1 className="font-serif text-[40px] font-normal">Got it.</h1>
      <p className={L.soft}>Your answer is saved. You&apos;ll see how everyone sorted these clips at the end of the round.</p>
      {c.borderline && <label className={`flex flex-col gap-1.5 text-[14px] ${L.soft}`}>Some clips are harder than others. Why did you pick it? (optional, a few words)
        <input value={why} onChange={(e) => setWhy(e.target.value.slice(0, 120))} className="min-h-12 rounded-[2px] border border-[#6E6D68] bg-transparent px-3 text-[16px] text-[#F8F7F4]" data-testid="lab-why" /></label>}
      <button type="button" onClick={after} className={`${limeBtn} mt-auto`} data-testid="lab-next">{i + 1 >= list.length ? "See how this round was sorted" : "Next clip"}</button>
    </LabScreen>
  );
  if (stage === "name") return (
    <LabScreen label="FRAME GAME" count={count} n={done} of={total} onStop={onStop} testid="lab-naming">
      <ClipView c={c} compact />
      <span className="self-start rounded-[2px] border border-[#D9F26B] px-2.5 py-1 text-[12px] font-medium text-[#D9F26B]">None of these fit</span>
      <h1 className="-mt-2 font-serif text-[34px] font-normal leading-[1.08]">Then what would you call it?</h1>
      <p className={`-mt-2 text-[14px] ${L.soft}`}>A few words is plenty. This is how we find the frames we missed, and better names for the ones we have.</p>
      <label className={`flex flex-col gap-2 text-[13px] ${L.soft}`}>Your name for this kind of thing
        <input value={named} onChange={(e) => setNamed(e.target.value.slice(0, 40))} autoFocus className="min-h-[60px] rounded-[2px] bg-[#F8F7F4] px-4 font-serif text-[24px] text-[#18181B]" data-testid="lab-named" /></label>
      <p className={`text-[12px] ${L.faint}`}>The owner reads typed answers before they are shown anywhere.</p>
      <button type="button" disabled={!named.trim()} onClick={() => pick("none")} className={limeBtn} data-testid="lab-named-send">Send and carry on</button>
      <button type="button" onClick={() => setStage("pick")} className={quietLink}>Back to the frames</button>
    </LabScreen>
  );
  const order = frameOrder(FRAMES, c.id);
  return (
    <LabScreen label="FRAME GAME" count={count} n={done} of={total} onStop={onStop} testid="lab-game">
      <ClipView c={c} onReport={() => setStage("report")} />
      <h1 className="font-serif text-[26px] font-normal">What kind of thing is this?</h1>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" data-testid="lab-frames">
        {order.map((f) => <button key={f.id} type="button" onClick={() => pick(f.id)} className={`${paperBtn} min-h-[52px] text-[17px]`} data-testid={`pick-${f.id}`}>{f.name}</button>)}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => setStage("name")} className="min-h-12 rounded-[2px] border border-[#D9F26B] text-[15px] font-medium text-[#D9F26B]" data-testid="pick-none">None of these fit</button>
        <button type="button" onClick={() => pick("unsure")} className={ghostBtn} data-testid="pick-unsure">Not sure</button>
      </div>
    </LabScreen>
  );
}

/* ---------- The end-of-round reveal ---------- */
function Reveal({ round, onFinish }: { round: { id: string; a: Answer; named?: string }[]; onFinish: () => void }) {
  return (
    <LabScreen label="FRAME GAME · ROUND DONE" testid="lab-reveal">
      <h1 className="font-serif text-[34px] font-normal leading-[1.08]">How this round was sorted.</h1>
      <p className={`-mt-2 text-[15px] ${L.soft}`}>Your answer beside everyone&apos;s. We show figures once a clip has at least {MIN_SORTS} sorts. <span className={L.faint}>(Preview: sample figures.)</span></p>
      <ul className="flex flex-col">
        {round.map(({ id, a, named }) => {
          const c = CLIPS.find((x) => x.id === id)!;
          const rows = (Object.entries(c.spread) as [FrameId, number][]).sort((x, y) => y[1] - x[1]).slice(0, 3);
          return (
            <li key={id} className="flex flex-col gap-2 border-t border-[#3A3B35] py-4" data-testid={`reveal-${id}`}>
              <div className="font-serif text-[20px]">{c.title}</div>
              <div className="text-[14px]"><span className={L.faint}>You said </span><strong className="font-semibold text-[#D9F26B]">{nameOf(a, named)}</strong></div>
              {c.sorts >= MIN_SORTS ? (
                <ul className="flex flex-col gap-1.5" aria-label="How everyone sorted it">
                  {rows.map(([f, n]) => (
                    <li key={f} className="grid grid-cols-[6.5rem_minmax(0,1fr)_2.75rem] items-center gap-3 text-[14px]">
                      <span className={f === a ? "font-semibold" : ""}>{FRAMES.find((x) => x.id === f)!.name}</span>
                      <span className={`h-3 ${L.track}`}><span className="block h-3" style={{ width: `${n}%`, background: f === a ? "#D9F26B" : "#A9A79F" }} /></span>
                      <span className="text-right tabular-nums">{n}%</span>
                    </li>))}
                  <li className={`text-[12px] ${L.faint}`}>{c.sorts} sorts</li>
                </ul>
              ) : <p className={`text-[14px] ${L.soft}`} data-testid="reveal-too-few">Too few sorts to show yet.</p>}
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={onFinish} className={limeBtn} data-testid="lab-finish-round">Finish the round</button>
    </LabScreen>
  );
}

/* ---------- Round finished (quiet figures, never a score) ---------- */
function Finished({ sorted, deleted, more, onHome, onAgain, onDelete }: { sorted: { id: string; a: Answer }[]; deleted: boolean; more: boolean; onHome: () => void; onAgain: () => void; onDelete: () => void }) {
  const [sure, setSure] = useState(false);
  const counted = sorted.filter((s) => { const c = CLIPS.find((x) => x.id === s.id)!; return c.sorts >= MIN_SORTS; });
  const like = counted.filter((s) => topTwo(CLIPS.find((x) => x.id === s.id)!)[0] === s.a).length;
  const inTen = counted.length ? Math.round((like / counted.length) * 10) : 0;
  return (
    <section className="bg-green text-[#F8F7F4]" data-testid="lab-finished">
      <div className="mx-auto flex min-h-[calc(100dvh-7rem)] max-w-[760px] flex-col gap-6 px-4 py-6 sm:px-6 md:min-h-[calc(100dvh-4rem)]">
        <Mono dot className="text-[#D9F26B]">FRAME LAB · ROUND DONE</Mono>
        <h1 className="font-serif text-[44px] font-normal leading-none">Thank you.</h1>
        <p className="font-serif text-[20px] text-[#CFE0D5]">Every answer helps, and you can stop here or carry on.</p>
        <dl className="grid grid-cols-2 gap-4 border-t border-[#F8F7F4]/40 pt-4 text-[15px]">
          <div><dt className="text-[#CFE0D5]">Clips sorted so far</dt><dd className="mt-1 text-[20px]" data-testid="lab-total">{sorted.length}</dd></div>
          <div><dt className="text-[#CFE0D5]">Sorted like most people</dt><dd className="mt-1 text-[20px]" data-testid="lab-likemost">{counted.length ? `about ${inTen} in 10` : "not enough figures yet"}</dd></div>
        </dl>
        <p className="-mt-2 text-[14px] text-[#CFE0D5]">This isn&apos;t a score. When you see something differently from most people, that&apos;s often the most useful answer. Only you can see these figures.</p>
        <div className="flex flex-col gap-2 bg-green-dark p-4">
          <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#CFE0D5]">On your Best in Class profile, once accounts are on</span>
          <span className="flex items-center gap-2.5 font-serif text-[22px]"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M4 10.5l4 4 8-9" stroke="#D9F26B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>Helped design CM</span>
        </div>
        <div className="mt-auto flex flex-col gap-2.5">
          <button type="button" onClick={onHome} className={limeBtn} data-testid="lab-finish">Back to the Frame Lab</button>
          {more && <button type="button" onClick={onAgain} className="flex min-h-[52px] items-center justify-center rounded-[2px] border border-[#F8F7F4] text-[16px] font-medium" data-testid="lab-again">Another round</button>}
          {!deleted && (!sure
            ? <button type="button" onClick={() => setSure(true)} className="min-h-11 text-[13px] text-[#CFE0D5] underline underline-offset-[3px]" data-testid="lab-delete">Delete my answers</button>
            : <div className="flex flex-wrap items-center justify-center gap-3 text-[14px]" role="alert">Delete every answer you&apos;ve given?
                <button type="button" onClick={() => { onDelete(); onHome(); }} className="min-h-11 border border-[#F8F7F4] px-4" data-testid="lab-delete-yes">Yes, delete them</button>
                <button type="button" onClick={() => setSure(false)} className="min-h-11 px-3 underline">Keep them</button></div>)}
        </div>
      </div>
    </section>
  );
}

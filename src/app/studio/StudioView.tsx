"use client";
import GetApp from "@/components/GetApp";
import { useBench } from "@/lib/bench";
import { FRAMES, PASSAGES, frameOf, levelFor, markReading, type FrameId, type Reading } from "@/lib/reading";
import { YourEvents } from "@/components/Events";
import Link from "next/link";
import { useEffect, useState } from "react";
import MindMap from "@/components/MindMap";
import { ModeSwitch } from "@/components/ModeSwitch";
import NotesBrowser from "@/components/NotesBrowser";
import FellowClassroom from "@/components/FellowClassroom";
import { HeroMotifs } from "@/components/Motifs";
import { Kicker, PillarGlyph, btn } from "@/components/ui";
import { LEDGER, RUNNING, dayMonth, pillarOf, sourceOf } from "@/lib/content";
import { pillarOfNote, useStudio } from "@/lib/studio";

type Tab = "notes" | "map" | "cited" | "ledger" | "classroom";

export default function StudioView({ note }: { note?: string }) {
  const { notes, citations, classmate, checks, setOpen } = useStudio();
  const [tab, setTab] = useState<Tab>("notes");
  const tabs: [Tab, string, number?][] = [["notes", "Notes", notes.length], ["map", "Mind Map"], ["cited", "Passages you’ve cited", citations.length], ["ledger", "Citation Ledger"], ["classroom", "Classroom"]];

  return (
    <main className="mx-auto max-w-[1100px] px-4 pb-24 pt-12 sm:px-8">
      <div className="relative isolate mb-8 flex flex-wrap items-end justify-between gap-6">
        <HeroMotifs a="quill" b="sundial" accentA="history" accentB="frontier" />
        <div className="max-w-[620px]">
          <Kicker className="mb-3.5">Private · only you can see this room</Kicker>
          <h1 className="mb-3.5 font-serif text-[clamp(36px,5vw,56px)] font-normal leading-[1.05] tracking-[-0.015em]">Your Commonplace Studio</h1>
          <p className="pretty font-serif text-[19px] text-ink2">Everything you’ve kept, in the order you kept it. This is a place for you first. Nothing leaves it unless you choose to share it.</p>
        </div>
        <Link href="/" className={btn.primary}>Back to this issue</Link>
      </div>

      <section className="mb-10 flex flex-wrap items-center gap-x-8 gap-y-3 border border-line bg-sheet px-6 py-5">
        <p className="flex-[1_1_300px] font-serif text-lg">
          {classmate ? "You’re a Classmate. You can share notes in The Commons and write letters."
            : "Sharing opens once you’ve built a small body of work: 6 notes across 3 pillars, in 2 formats. Begin with yourself; it makes what you share later mean more."}
        </p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {checks.map((c) => (
            <li key={c.label} className={`flex items-center gap-1.5 text-[13px] ${c.ok ? "text-green" : "text-muted"}`}>
              <span aria-hidden="true" className="h-2 w-2 rounded-full border" style={{ borderColor: "currentColor", background: c.ok ? "currentColor" : "transparent" }} />
              {c.label}<span className="sr-only">{c.ok ? " (done)" : " (not yet)"}</span>
            </li>
          ))}
        </ul>
      </section>

      <LookingBack />
      <YourReading />
      <GetApp variant="card" />
      <YourEvents />
      <div className="mb-8"><ModeSwitch /></div>

      <div className="mb-8 flex items-end gap-6 border-b border-line">
      <div className="-mb-px flex min-w-0 flex-1 gap-6 overflow-x-auto" role="tablist" aria-label="My Studio">
        {tabs.map(([k, label, n]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`-mb-px whitespace-nowrap border-b-2 pb-3 text-sm font-medium ${tab === k ? "border-green text-green" : "border-transparent text-muted hover:text-ink"}`}>
            {label}{n !== undefined && <span className="ml-1.5 text-xs text-muted">{n}</span>}
          </button>
        ))}
      </div>
        <Link href="/letters" className="-mb-px whitespace-nowrap border-b-2 border-transparent pb-3 text-sm font-medium text-muted no-underline hover:text-ink">Letters →</Link>
        <Link href="/clubs" className="-mb-px whitespace-nowrap border-b-2 border-transparent pb-3 text-sm font-medium text-muted no-underline hover:text-ink">Book clubs →</Link>
      </div>

      {tab === "notes" && (
        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[13px] text-muted">Click any note to open it in full: read, edit, share or delete it.</p>
            <span className="flex flex-wrap gap-3">
              <Link href="/studio/book" className={btn.outline}>Print as a book</Link>
              <button type="button" className={btn.primary} onClick={() => setOpen(true)}>New note</button>
            </span>
          </div>
          <NotesBrowser start={note} />
        </div>
      )}

      {tab === "map" && <MindMap notes={notes} />}

      {tab === "classroom" && <FellowClassroom />}

      {tab === "cited" && (
        <div>
          {citations.length === 0 && <p className="font-serif text-[17px] italic text-muted">Nothing yet. When a passage stays with you, highlight it anywhere on the site and choose Cite.</p>}
          {citations.map((c) => (
            <div key={c.id} className="border-b border-line py-5">
              <blockquote className="border-l-2 border-green pl-4 font-serif text-lg">“{c.passage}”</blockquote>
              {c.note && <p className="mt-2 pl-4 text-sm text-ink2">Your note: {c.note}</p>}
              <p className="mt-2 pl-4 text-xs text-muted">From <Link href={c.href} className="hover:text-ink">“{c.source}”</Link> by {c.author} · {dayMonth(c.date)}</p>
            </div>
          ))}
        </div>
      )}

      {tab === "ledger" && (
        <div>
          <p className="mb-5 max-w-2xl text-[13px] text-muted">Where your words have travelled. Only you can see this list; nobody else ever sees a count. (Sample entries.)</p>
          {LEDGER.map((l, i) => (
            <div key={i} className="border-b border-line py-5">
              <p className="font-serif text-lg">“{l.passage}”</p>
              <p className="mt-1 text-[13px] text-muted">Cited by {l.who} {l.where} · {l.date}</p>
            </div>
          ))}
        </div>
      )}

      <YourData />
    </main>
  );
}

/** Download and delete my data (docs/ARCHITECTURE.md §18). For now it is everything this browser keeps. */
function YourData() {
  const { wipe, say } = useStudio();
  const [asking, setAsking] = useState(false);
  const [typed, setTyped] = useState("");
  const download = () => {
    const out: Record<string, unknown> = { site: "Best in Class", exported: new Date().toISOString(), note: "Everything this browser keeps for Best in Class." };
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i)!;
        if (!k.startsWith("bic-") || k === "bic-bench-v1") continue; // the Bench is the editor’s, not member data
        const v = localStorage.getItem(k) ?? "";
        try { out[k] = JSON.parse(v); } catch { out[k] = v; }
      }
    } catch { /* storage blocked */ }
    const url = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = `best-in-class-my-data-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const erase = () => {
    wipe();
    try { for (const k of Object.keys(localStorage)) if (k.startsWith("bic-") && k !== "bic-studio-v1" && k !== "bic-bench-v1") localStorage.removeItem(k); } catch { /* fine */ }
    setAsking(false); setTyped(""); say("Everything in your Studio has been deleted.");
  };
  return (
    <section aria-labelledby="your-data" className="mt-16 border-t border-line pt-8">
      <h2 id="your-data" className="mb-2 font-serif text-2xl font-normal">Your data</h2>
      <p className="mb-5 max-w-2xl text-[15px] text-ink2">Everything you make here is yours. Take a copy whenever you like, or delete it all. For now it is kept only in this browser; once accounts arrive, the same buttons will cover everything we hold. <Link href="/privacy" className="text-green underline underline-offset-4">Privacy</Link></p>
      <div className="flex flex-wrap gap-3">
        <button type="button" className={btn.outline} onClick={download}>Download my data</button>
        <button type="button" className="min-h-11 border border-sienna px-5 text-sm font-medium text-sienna hover:bg-sienna hover:text-white" onClick={() => setAsking(true)}>Delete my data</button>
      </div>
      {asking && (
        <div role="alertdialog" aria-labelledby="del-h" className="mt-5 max-w-xl border border-sienna bg-sheet p-5">
          <p id="del-h" className="mb-2 font-serif text-lg">Delete everything in your Studio?</p>
          <p className="mb-3 text-[14px] text-ink2">Your notes, sketches, voice notes, citations and settings will be gone for good. Consider downloading a copy first. Type <strong>DELETE</strong> to confirm.</p>
          <input value={typed} onChange={(e) => setTyped(e.target.value)} aria-label="Type DELETE to confirm" className="mb-3 min-h-11 w-full border border-line bg-card px-3" autoFocus />
          <div className="flex gap-3">
            <button type="button" disabled={typed.trim() !== "DELETE"} onClick={erase} className="min-h-11 bg-sienna px-5 text-sm font-medium text-white disabled:opacity-40">Delete for good</button>
            <button type="button" className={btn.outline} onClick={() => { setAsking(false); setTyped(""); }}>Keep it</button>
          </div>
        </div>
      )}
    </section>
  );
}

/** "A year ago you wrote…" (owner, 4 Dec 2026): now and then, one older note beside this issue's question, so you can
 *  see how your thinking has moved. Picked once a day; "Not today" hides it until tomorrow. No streaks, no counts. */
function LookingBack() {
  const { notes, ready } = useStudio();
  const [hidden, setHidden] = useState(true);
  const day = new Date().toISOString().slice(0, 10);
  useEffect(() => { try { setHidden(localStorage.getItem("bic-lookback-hide") === day); } catch { setHidden(false); } }, [day]);
  if (!ready || hidden) return null;
  const now = Date.now();
  const old = notes.filter((n) => now - new Date(n.date).getTime() > 21 * 864e5);
  if (!old.length) return null;
  // The same note all day, a different one another day.
  const pick = old[[...day].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % old.length];
  const days = Math.round((now - new Date(pick.date).getTime()) / 864e5);
  const say = (n: number) => ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven"][n] ?? String(n);
  const when = days >= 330 ? (days >= 700 ? `${say(Math.round(days / 365))} years ago` : "A year ago") : days >= 60 ? `${say(Math.round(days / 30))} months ago` : `${say(Math.round(days / 7))} weeks ago`;
  return (
    <section aria-labelledby="lookback-h" className="mb-8 grid gap-4 border border-line bg-card p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
      <div>
        <div id="lookback-h" className="kicker mb-1 !text-green">{when} you wrote</div>
        <div className="font-serif text-xl">{pick.title}</div>
        <p className="mt-1 line-clamp-3 font-serif text-[16px] italic text-ink2">{pick.body}</p>
        <p className="mt-2 text-[13px] text-muted">Beside this issue’s question, “{RUNNING.question}”: would you write it the same way today?</p>
      </div>
      <div className="flex flex-wrap gap-3 sm:flex-col sm:items-end">
        <Link href={`/studio?note=${encodeURIComponent(pick.id)}`} className="text-[13px] text-green underline underline-offset-4">Read it again</Link>
        <button type="button" className="text-[13px] text-muted underline underline-offset-4 hover:text-ink" onClick={() => { setHidden(true); try { localStorage.setItem("bic-lookback-hide", day); } catch { /* fine */ } }}>Not today</button>
      </div>
    </section>
  );
}

/** Your reading (owner, 4 Dec 2026): the private mix of frames behind what you've written about (the dose), and your
 * reading-practice level. Nothing here is shared or compared with anyone. */
function YourReading() {
  const { notes, ready } = useStudio();
  const bench = useBench();
  const [readings, setReadings] = useState<Record<string, Reading>>({});
  useEffect(() => { try { const r = localStorage.getItem("bic-reading-v1"); if (r) setReadings(JSON.parse(r)); } catch { /* fine */ } }, []);
  if (!ready) return null;
  const linked = notes.filter((n) => n.workId && sourceOf(n.workId));
  const mix = FRAMES.map((f) => ({ f, n: linked.filter((n) => bench.frameFor(n.workId) === f.id).length })).filter((x) => x.n > 0);
  const total = mix.reduce((a, x) => a + x.n, 0);
  const top = [...mix].sort((a, b) => b.n - a.n)[0];
  const good = PASSAGES.filter((p) => readings[p.id] && markReading(p, readings[p.id]).score === 2).length;
  const shades: Record<FrameId, string> = { play: "#B08D3C", story: "#6B4E71", satire: "#9A3412", opinion: "#4F6F52", persuasion: "#2F5D7C", advert: "#7F1D1D", instruction: "#3D5A40", fact: "#1B4332" };
  return (
    <section aria-labelledby="reading-h" className="mb-8 grid gap-5 border border-line bg-card p-5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]" data-testid="your-reading">
      <div>
        <div id="reading-h" className="kicker mb-1 !text-green">Your reading diet</div>
        {total ? <>
          <p className="mb-3 text-[14px] text-ink2">What you’ve written about, by the frame it was made in. Only you see this.</p>
          <div className="mb-2 flex h-3 overflow-hidden" role="img" aria-label={mix.map((x) => `${x.f.name}: ${x.n}`).join(", ")} data-testid="diet-bar">
            {mix.map((x) => <span key={x.f.id} style={{ width: `${(x.n / total) * 100}%`, background: shades[x.f.id] }} />)}
          </div>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-ink2">{mix.map((x) => <li key={x.f.id} className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: shades[x.f.id] }} />{x.f.name} {x.n}</li>)}</ul>
          <p className="mt-3 text-[13px] text-muted">Most of it was made as {frameOf(top.f.id).name.toLowerCase()}. Everything conditions us a little, so it’s worth knowing your mix.</p>
        </> : <p className="text-[14px] text-ink2">Write about a work or a lecture, and the mix of frames you’re taking in will show here.</p>}
      </div>
      <div className="flex flex-col gap-2 border-t border-line pt-4 md:border-l md:border-t-0 md:pl-5 md:pt-0">
        <div className="kicker !text-green">Reading practice</div>
        <div className="font-serif text-xl">{levelFor(good).name}</div>
        <p className="text-[13px] text-ink2">{good} of {PASSAGES.length} passages read in line with the standard.</p>
        <Link href="/reading/practice" className="text-[14px] text-green underline underline-offset-4" data-testid="studio-practice">Practise reading →</Link>
      </div>
    </section>
  );
}

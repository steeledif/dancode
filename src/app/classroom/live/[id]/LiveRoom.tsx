"use client";
// Inside one live class: the stage, the session's steps, the live reflection, the question box, and My Studio beside it.
import Link from "next/link";
import { useState } from "react";
import DockedStudio from "@/components/DockedStudio";
import { Kicker, PillarLabel, btn } from "@/components/ui";
import { calendarFile, edLiveStart, liveState, useBench } from "@/lib/bench";
import { LIVE_FELLOW, LIVE_NOW, RUNNING, type PillarId } from "@/lib/content";
import { Person } from "../../LiveView";

export default function LiveRoom({ id }: { id: string }) {
  const b = useBench();
  const ed = id === "editorial";
  const f = LIVE_FELLOW.find((c) => c.id === id);
  const room = ed
    ? { title: LIVE_NOW.title, blurb: LIVE_NOW.blurb, hosts: LIVE_NOW.hosts, arc: LIVE_NOW.arc, reflection: LIVE_NOW.reflection, table: LIVE_NOW.table, pillar: "history" as PillarId, context: `This issue’s live class · Issue ${RUNNING.issue}: ${RUNNING.title}` }
    : { ...f!, context: `Live class · series ${f!.series}` };
  const start = ed ? edLiveStart(b.edLive.at) : new Date();
  const state = ed ? liveState(start, b.edLive.mins) : "live";
  const [q, setQ] = useState("");
  const [hint, setHint] = useState("");
  const [mine, setMine] = useState<string[]>([]);
  const offer = () => {
    const t = q.trim();
    if (t.split(/\s+/).length < 6) return setHint("Take a moment: a full sentence helps the hosts understand what you’re reaching for.");
    setMine((m) => [...m, t]); setQ(""); setHint("Thank you. Your question is with the hosts.");
  };

  return (
    <main className="mx-auto max-w-[1320px] px-4 pb-24 pt-7 sm:px-8">
      <Link href="/classroom" className="mb-6 inline-block text-[13px] text-muted hover:text-ink">← Leave, back to Live classes</Link>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-12">
        <div className="flex min-w-0 flex-col gap-7">
          <header>
            <div className="mb-2 flex flex-wrap items-center gap-3">
              <span suppressHydrationWarning className={`px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] ${state === "live" ? "bg-sienna text-white" : "border border-line text-ink2"}`}>
                {state === "live" ? "● Live now" : state === "upcoming" ? `Starts ${start.toLocaleString("en-GB", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })}` : "Finished"}
              </span>
              <PillarLabel id={room.pillar} />
            </div>
            <h1 className="mb-1 font-serif text-[clamp(30px,4vw,44px)] font-normal leading-[1.08]">{room.title}</h1>
            <p className="text-[13px] text-muted">{room.context}</p>
          </header>

          {state !== "live" && (
            <div className="flex flex-wrap items-center gap-4 border border-line bg-sheet px-5 py-4">
              <span className="font-serif text-lg">{state === "upcoming" ? "This class hasn’t started yet." : "This class has finished. The recording will be in Classes."}</span>
              {state === "upcoming" && <button type="button" className={btn.outline} onClick={() => calendarFile(room.title, start, b.edLive.mins)}>Add to my calendar</button>}
            </div>
          )}

          <div className={`grid gap-3 ${room.hosts.length > 1 ? "sm:grid-cols-2" : ""}`}>
            {room.hosts.map((h) => (
              <div key={h.name} className="stripes relative aspect-video">
                <div className="absolute left-3.5 top-3.5 font-mono text-[11px] text-[#8e8c84]">{h.cam}</div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 to-transparent px-4 py-3.5 text-paper">
                  <div className="font-serif text-[19px]">{h.name}</div><div className="text-xs text-[#cfcdc6]">{h.badge}</div>
                </div>
              </div>
            ))}
          </div>
          <p className="pretty font-serif text-lg text-ink2">{room.blurb}</p>
          <div className="grid gap-6 sm:grid-cols-2">
            {room.hosts.map((h) => (
              <div key={h.name}><Kicker className="mb-1.5">{h.kind}</Kicker><div className="mb-1 font-serif text-xl"><Person name={h.name} /></div><p className="text-sm text-ink2">{h.bio}</p></div>
            ))}
          </div>
          <div>
            <Kicker className="border-b border-ink pb-2.5">The session, step by step</Kicker>
            {room.arc.map(([time, title, note, st]) => (
              <div key={time} className={`grid grid-cols-[56px_minmax(0,1fr)_auto] items-baseline gap-4 border-b border-line py-4 ${st === "Now" && state === "live" ? "bg-sheet" : ""}`}>
                <span className="pl-1 text-[13px] tabular-nums text-muted">{time}</span>
                <div><div className="font-serif text-lg">{title}</div><div className="text-[13px] text-muted">{note}</div></div>
                <span className={`pr-1 text-xs font-medium ${st === "Now" && state === "live" ? "text-green" : "text-muted"}`}>{state === "live" ? st : ""}</span>
              </div>
            ))}
          </div>
          <div className="bg-green p-6 text-paper">
            <div className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-green-pale">Live reflection · sit with this for a minute</div>
            <div className="pretty font-serif text-[23px] leading-snug">{room.reflection}</div>
          </div>
          <div className="flex flex-col gap-3 border border-line bg-sheet p-6">
            <label htmlFor="q" className="font-serif text-[22px]">Submit a thoughtful question</label>
            <p className="text-[13px] text-muted">One or two sentences is plenty. Questions are read by the hosts, not ranked by the room.</p>
            <textarea id="q" value={q} onChange={(e) => { setQ(e.target.value); setHint(""); }} placeholder="I’ve been wondering…" disabled={state !== "live"}
              className="min-h-28 resize-y border border-line bg-card px-3.5 py-3 font-serif text-[17px] disabled:opacity-60" />
            <div aria-live="polite">{hint && <div className="text-[13px] text-muted">{hint}</div>}</div>
            <button type="button" className={`${btn.primary} self-end`} onClick={offer} disabled={state !== "live"}>{state === "live" ? "Offer this question" : "Questions open when it’s live"}</button>
            {mine.map((m, i) => <div key={i} className="border-t border-line pt-2.5"><div className="font-serif">{m}</div><div className="text-xs text-green">With the hosts for the closing discussion</div></div>)}
          </div>
          <div>
            <Kicker className="mb-2">On the table</Kicker>
            {room.table.map((t) => <div key={t.text} className="border-t border-line py-3.5"><div className="font-serif text-[17px]">“{t.text}”</div><div className="mt-1 text-xs text-muted">{t.who}</div></div>)}
          </div>
        </div>
        <DockedStudio itemId={`live-${id}`} title={room.title} pillar={room.pillar} t={0} mark={0} focus={0} />
      </div>
    </main>
  );
}

"use client";
// Live classes (owner, 30 Nov 2026): three clear sets, top to bottom.
// 1. This issue's live class: large on the day (or by the Bench setting), otherwise a slim bar.
// 2. Live now: Fellows' series classes on at this moment.  3. Coming up: everything booked.
import Link from "next/link";
import { useState } from "react";
import { BrowseControls, START_BROWSE, type Browse } from "@/components/Browse";
import { Kicker, PillarGlyph, PillarLabel, SectionBar, btn } from "@/components/ui";
import { calendarFile, edLiveLarge, edLiveStart, liveState, useBench } from "@/lib/bench";
import { LIVE_FELLOW, LIVE_NOW, MEMBERS, RUNNING, SCHEDULE, pillarOf, type PillarId } from "@/lib/content";

const timeText = (d: Date) => d.toLocaleString("en-GB", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });

export function Person({ name }: { name: string }) {
  const m = MEMBERS.find((x) => x.name === name);
  return m ? <Link href={`/members/${m.id}`} className="underline underline-offset-4 hover:text-ink">{name}</Link> : <>{name}</>;
}

export default function LiveView() {
  const b = useBench();
  const start = edLiveStart(b.edLive.at);
  const state = liveState(start, b.edLive.mins);
  const large = b.ready && edLiveLarge(b.edLive);
  const now = new Date();
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const weekEnd = day(now) + 7 * 864e5;
  const [f, setF] = useState<Browse>(START_BROWSE);
  const filtered = f.pillar !== "all" || !!f.q.trim();
  const q = f.view === "topic" ? f.q.trim().toLowerCase() : "";
  const keep = (x: { pillar: PillarId; title: string; series: string; host: string }) =>
    (f.pillar === "all" || x.pillar === f.pillar) && (!q || `${x.title} ${x.series} ${x.host}`.toLowerCase().includes(q));
  const liveNow = LIVE_FELLOW.map((c) => ({ ...c, host: c.hosts.map((h) => h.name).join(" ") })).filter(keep)
    .sort((x, y) => (f.newest ? 1 : -1) * x.title.localeCompare(y.title));
  const upcoming = SCHEDULE.map((s) => ({ ...s, start: new Date(s.at) })).filter((s) => liveState(s.start, s.mins) === "upcoming").filter(keep)
    .sort((x, y) => (f.newest ? 1 : -1) * (x.start.getTime() - y.start.getTime()));
  /** By topic: grouped by series. By pillar: Live now in one list, Coming up by Today / This week / Later. */
  function groupsOf<T extends { series: string; start?: Date }>(items: T[], byDay = false): [string, T[]][] {
    const keys = f.view === "topic" ? [...new Set(items.map((x) => x.series))]
      : byDay ? ["Today", "This week", "Later"] : [""];
    const keyOf = (x: T) => f.view === "topic" ? x.series : !byDay ? ""
      : day(x.start!) === day(now) ? "Today" : day(x.start!) < weekEnd ? "This week" : "Later";
    const out = keys.map((k) => [k, items.filter((x) => keyOf(x) === k)] as [string, T[]]).filter(([, v]) => v.length);
    return f.view === "pillar" && byDay && !f.newest ? out.reverse() : out;
  }

  return (
    <main className="mx-auto max-w-[1240px] px-4 pb-24 pt-10 sm:px-8">
      <div className="mb-8 max-w-[760px]">
        <h1 className="mb-2 font-serif text-[clamp(34px,4.5vw,50px)] font-normal leading-[1.05]">Live classes</h1>
        <p className="font-serif text-lg text-ink2">Live seminars and classes. No chat and no viewer counts. Your questions go straight to the hosts.</p>
      </div>

      {/* 1. This issue's live class */}
      {large ? (
        <section aria-label="This issue’s live class" className="mb-12 grid overflow-hidden border border-line md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="stripes relative min-h-56">
            <span className={`absolute left-4 top-4 px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] ${state === "live" ? "bg-sienna text-white" : "bg-paper text-ink"}`}>
              {state === "live" ? "● Live now" : `Starts ${start.toDateString() === now.toDateString() ? "today" : timeText(start).split(",")[0]} at ${start.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" })}`}
            </span>
            <div className="absolute bottom-4 left-4 right-4 font-mono text-xs text-[#8e8c84]">seminar stage — {LIVE_NOW.title.toLowerCase()}</div>
          </div>
          <div className="flex flex-col gap-3 bg-sheet p-6 sm:p-8">
            <Kicker className="!text-green">This issue’s live class</Kicker>
            <h2 className="font-serif text-[30px] font-normal leading-tight">{LIVE_NOW.title}</h2>
            <p className="text-[13px] text-muted">Part of Issue {RUNNING.issue}: <Link href="/" className="underline underline-offset-4">{RUNNING.title}</Link> · {b.edLive.mins} minutes</p>
            <p className="text-sm text-ink2">With {LIVE_NOW.hosts.map((h, i) => <span key={h.name}>{i ? " and " : ""}<Person name={h.name} /></span>)}</p>
            <p className="text-[13px] text-muted">{LIVE_NOW.arc.map((a) => a[1]).join(" → ")}</p>
            <div className="mt-2 flex flex-wrap gap-3">
              {state === "live" ? <Link href="/classroom/live/editorial" className={btn.primary}>Take a seat</Link>
                : <button type="button" className={btn.primary} onClick={() => calendarFile(LIVE_NOW.title, start, b.edLive.mins)}>Add to my calendar</button>}
              <Link href="/classroom/live/editorial" className={btn.outline}>{state === "live" ? "What happens in it" : "See the room"}</Link>
            </div>
          </div>
        </section>
      ) : (
        <section aria-label="This issue’s live class" className="mb-12 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-line bg-sheet px-4 py-3 text-sm">
          <span className="kicker !text-green">This issue’s live class</span>
          <span className="font-serif text-base">“{LIVE_NOW.title}”</span>
          <span className="text-muted" suppressHydrationWarning>{!b.ready ? "" : state === "over" ? "Finished. The recording will be in Classes." : timeText(start)}</span>
          {state !== "over" && <button type="button" className="ml-auto text-[13px] text-green underline underline-offset-4" onClick={() => calendarFile(LIVE_NOW.title, start, b.edLive.mins)}>Add to my calendar</button>}
        </section>
      )}

      {/* Search and filters for Live now and Coming up (owner, 30 Nov 2026): one set for both. */}
      <BrowseControls b={f} set={setF} search order={["Soonest first ↓", "Latest first ↑"]} searchLabel="Search classes, hosts or series…" />

      {/* 2. Live now */}
      <section className="mb-12" aria-labelledby="live-now">
        <SectionBar colour={pillarOf("history").colour} />
        <h2 id="live-now" className="mb-5 border-b border-ink pb-2.5 font-serif text-2xl font-normal">Live now <span className="text-base text-muted">· {liveNow.length}</span></h2>
        {liveNow.length === 0 ? <p className="font-serif italic text-muted">{filtered ? "Nothing live matches what you picked." : "Nothing else is live right now. See what’s coming up below."}</p>
          : groupsOf(liveNow).map(([g, items]) => (
            <div key={g} className="mb-6">
              {g && <Kicker className="mb-3">{g}</Kicker>}
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map((c) => <LiveCard key={c.id} c={c} />)}</ul>
            </div>
          ))}
      </section>

      {/* 3. Coming up */}
      <section aria-labelledby="coming-up">
        <SectionBar colour={pillarOf("frontier").colour} />
        <h2 id="coming-up" className="mb-2 border-b border-ink pb-2.5 font-serif text-2xl font-normal">Coming up <span className="text-base text-muted">· {upcoming.length}</span></h2>
        {groupsOf(upcoming, true).map(([label, items]) => (
          <div key={label} className="mt-5">
            <Kicker className="mb-1">{label}</Kicker>
            {items.map((s) => (
              <div key={s.id} className="grid items-center gap-x-6 gap-y-1 border-b border-line py-4 sm:grid-cols-[170px_minmax(0,1fr)_auto]">
                <span className="text-[13px] tabular-nums text-ink2">{s.when}</span>
                <div>
                  <div className="flex items-center gap-2 font-serif text-lg"><PillarGlyph id={s.pillar} />{s.title}</div>
                  <div className="text-[13px] text-muted"><Person name={s.host} /> · {s.series}</div>
                </div>
                <button type="button" className="justify-self-start text-[13px] text-green underline underline-offset-4 sm:justify-self-end" onClick={() => calendarFile(s.title, s.start, s.mins)}>Add to my calendar</button>
              </div>
            ))}
          </div>
        ))}
        {upcoming.length === 0 && <p className="mt-4 font-serif italic text-muted">{filtered ? "Nothing coming up matches what you picked." : "Nothing booked yet."}</p>}
        <p className="mt-6 text-[13px] text-muted">Missed one? Recordings of past live classes are in <Link href="/classroom?tab=classes" className="text-green underline underline-offset-4">Classes</Link>.</p>
      </section>
    </main>
  );
}

function LiveCard({ c }: { c: (typeof LIVE_FELLOW)[number] }) {
  return (
    <li className="flex flex-col overflow-hidden border border-line">
      <Link href={`/classroom/live/${c.id}`} className="stripes relative block aspect-video" aria-label={`Join: ${c.title}`}>
        <span className="absolute left-3 top-3 bg-sienna px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white">● Live</span>
      </Link>
      <div className="tint-bg flex flex-1 flex-col gap-1.5 p-4" style={{ ["--t" as string]: pillarOf(c.pillar).tint, ["--c" as string]: pillarOf(c.pillar).colour }}>
        <PillarLabel id={c.pillar} />
        <Link href={`/classroom/live/${c.id}`} className="font-serif text-xl leading-snug hover:underline hover:underline-offset-4">{c.title}</Link>
        <span className="text-[13px] text-muted"><Person name={c.hosts[0].name} /> · {c.series}</span>
        <Link href={`/classroom/live/${c.id}`} className={`${btn.primary} mt-2 self-start`}>Join</Link>
      </div>
    </li>
  );
}

"use client";
// The owner's Numbers (owner, 4 Dec 2026): how many members, how long visits last, what gets watched and finished, and
// which pillars hold people, so the owner knows where to put the work. Totals and averages only, nobody named, and
// never shown to members. Real figures come from the database (numbers_summary in "SQL Supabase/1-best-in-class.sql"); until it is
// connected, sample figures are shown and clearly marked.
import { useEffect, useMemo, useState } from "react";
import { CLASSES, PILLARS, WORKS, type PillarId } from "@/lib/content";
import { btn, chipClass } from "@/components/ui";

type PillarRow = { pillar: string; starts: number; finishes: number; watch_seconds: number; notes: number; items: number };
type Summary = {
  days: number; members: { total: number; joiner: number; classmate: number; fellow: number; host: number; new7: number; new30: number };
  visits: number; avgVisitSeconds: number; avgVideosPerVisit: number; avgPagesPerVisit: number;
  perDay: { day: string; visits: number }[]; sources: Record<string, number>; devices: Record<string, number>; actions: Record<string, number>;
  pillars: PillarRow[]; types: { type: string; starts: number; finishes: number }[]; items: { item: string; pillar: string; starts: number; finishes: number }[];
};

/** Made-up figures with a fixed pattern, so the dashboard can be seen before the database is connected. */
function sampleSummary(days: number): Summary {
  let seed = 7;
  const r = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const scale = days / 30;
  const perDay = Array.from({ length: Math.min(days, 90) }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (Math.min(days, 90) - 1 - i)); return { day: d.toISOString().slice(0, 10), visits: Math.round(40 + i * 0.8 + r() * 30 + (d.getDay() === 0 ? 18 : 0)) }; });
  const shape: Record<PillarId, [number, number, number]> = { body: [1, 0.64, 1.1], medicine: [0.55, 0.52, 0.6], psychology: [1.25, 0.58, 1.3], philosophy: [0.8, 0.71, 1.6], history: [0.7, 0.47, 0.7], frontier: [0.4, 0.33, 0.35] };
  const pillars = PILLARS.map((p) => { const [v, f, n] = shape[p.id]; const items = [...Object.values(WORKS).filter((w) => w.pillar === p.id), ...CLASSES.filter((c) => c.pillar === p.id)].length || 1; const starts = Math.round(420 * v * scale); return { pillar: p.id, starts, finishes: Math.round(starts * f), watch_seconds: Math.round(starts * 9 * 60 * f), notes: Math.round(60 * n * scale), items }; });
  const items = [...Object.values(WORKS).map((w) => ({ id: w.id, pillar: w.pillar })), ...CLASSES.filter((c) => !c.comingSoon).map((c) => ({ id: c.id, pillar: c.pillar }))].map((x) => { const s = Math.round((10 + r() * 90) * scale); return { item: x.id, pillar: x.pillar, starts: s, finishes: Math.round(s * (0.25 + r() * 0.6)) }; });
  return {
    days, members: { total: 312, joiner: 241, classmate: 58, fellow: 10, host: 3, new7: 19, new30: 74 },
    visits: Math.round(2140 * scale), avgVisitSeconds: 11 * 60 + 40, avgVideosPerVisit: 1.6, avgPagesPerVisit: 4.2,
    perDay, sources: { search: Math.round(820 * scale), direct: Math.round(640 * scale), shared: Math.round(510 * scale), "other site": Math.round(170 * scale) },
    devices: { phone: Math.round(1290 * scale), computer: Math.round(720 * scale), tablet: Math.round(130 * scale) },
    actions: { note: Math.round(380 * scale), answer: Math.round(120 * scale), cite: Math.round(210 * scale), book_pdf: Math.round(14 * scale), club_join: Math.round(40 * scale), app_installed: Math.round(65 * scale), event_interest: Math.round(171 * scale) },
    pillars, items,
    types: [{ type: "work:intro", starts: Math.round(1300 * scale), finishes: Math.round(1010 * scale) }, { type: "work:full", starts: Math.round(560 * scale), finishes: Math.round(270 * scale) }, { type: "class:intro", starts: Math.round(380 * scale), finishes: Math.round(300 * scale) }, { type: "class:full", starts: Math.round(250 * scale), finishes: Math.round(140 * scale) }],
  };
}

const KEY = "bic-numbers-key";
const TYPE_NAME: Record<string, string> = { "work:intro": "Lecture Doorways (3 min)", "work:full": "Full lectures", "class:intro": "Class Doorways (3 min)", "class:full": "Full classes" };
const ACTION_NAME: Record<string, string> = { note: "Notes written", answer: "Issue answers written", cite: "Passages cited", club_join: "Book club joins", book_pdf: "Books saved as PDF", app_installed: "Added to a home screen", event_interest: "Interested in events" };
const mins = (s: number) => `${Math.floor(s / 60)}m ${String(Math.round(s % 60)).padStart(2, "0")}s`;
const hours = (s: number) => (s >= 3600 ? `${Math.round(s / 360) / 10} h` : `${Math.round(s / 60)} min`);
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const titleOf = (id: string) => WORKS[id]?.title ?? CLASSES.find((c) => c.id === id)?.title ?? id;

function Tile({ label, value, note, testid }: { label: string; value: string | number; note?: string; testid?: string }) {
  return <div className="flex flex-col gap-1 border border-line bg-card p-4" data-testid={testid}><span className="kicker">{label}</span><span className="font-serif text-[32px] leading-none text-ink">{value}</span>{note && <span className="text-[12px] text-muted">{note}</span>}</div>;
}

/** One-series bar list (sources, devices): one hue, value written beside each bar. */
function Bars({ data, label }: { data: Record<string, number>; label: string }) {
  const rows = Object.entries(data).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...rows.map((x) => x[1])), total = rows.reduce((t, x) => t + x[1], 0);
  return (
    <figure className="flex flex-col gap-2 border border-line bg-card p-4">
      <figcaption className="kicker">{label}</figcaption>
      {rows.map(([k, v]) => (
        <div key={k} className="grid grid-cols-[6.5rem_minmax(0,1fr)_4.5rem] items-center gap-2 text-[14px]" title={`${k}: ${v} (${pct(v, total)}%)`}>
          <span className="truncate capitalize text-ink2">{k}</span>
          <span className="h-3 bg-line"><span className="block h-full rounded-r-[4px] bg-green" style={{ width: `${(v / max) * 100}%` }} /></span>
          <span className="text-right tabular-nums text-ink2">{pct(v, total)}%</span>
        </div>
      ))}
    </figure>
  );
}

/** Visits per day: one series, so no legend; hover a bar for its day. */
function PerDay({ data }: { data: Summary["perDay"] }) {
  const [hover, setHover] = useState<number | null>(null);
  if (!data.length) return null;
  const max = Math.max(1, ...data.map((d) => d.visits));
  const h = hover === null ? null : data[hover];
  return (
    <figure className="border border-line bg-card p-4">
      <figcaption className="mb-3 flex items-baseline justify-between gap-3"><span className="kicker">Visits per day</span><span className="text-[13px] text-ink2" aria-live="polite">{h ? `${new Date(h.day + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short" })}: ${h.visits} visits` : `Highest: ${max}`}</span></figcaption>
      <div className="flex h-36 items-end gap-[2px] border-b border-line" onMouseLeave={() => setHover(null)} role="img" aria-label={`Visits per day, from ${data[0].day} to ${data[data.length - 1].day}, highest ${max}.`}>
        {data.map((d, i) => <span key={d.day} className="relative flex h-full flex-1 items-end" onMouseEnter={() => setHover(i)}><span className={`block w-full rounded-t-[4px] ${hover === i ? "bg-green-dark" : "bg-green/80"}`} style={{ height: `${Math.max(2, (d.visits / max) * 100)}%` }} /></span>)}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-muted"><span>{data[0].day.slice(5)}</span><span>{data[data.length - 1].day.slice(5)}</span></div>
    </figure>
  );
}

export default function Numbers() {
  const [days, setDays] = useState(30);
  const [state, setState] = useState<{ connected: boolean; locked?: boolean; error?: string; summary?: Summary } | null>(null);
  const [key, setKey] = useState("");
  const [typed, setTyped] = useState("");
  const [pillarPick, setPillarPick] = useState<PillarId>("body");
  useEffect(() => { try { setKey(localStorage.getItem(KEY) ?? ""); } catch { /* fine */ } }, []);
  useEffect(() => {
    let live = true;
    fetch(`/api/numbers?days=${days}`, { headers: key ? { "x-numbers-key": key } : {} }).then((r) => r.json()).then((j) => { if (live) setState(j); }).catch(() => { if (live) setState({ connected: false }); });
    return () => { live = false; };
  }, [days, key]);
  const real = state?.summary;
  const s = useMemo(() => real ?? sampleSummary(days), [real, days]);

  const pillarRows = PILLARS.map((p) => { const r = s.pillars.find((x) => x.pillar === p.id) ?? { pillar: p.id, starts: 0, finishes: 0, watch_seconds: 0, notes: 0, items: 0 }; return { p, ...r, rate: pct(r.finishes, r.starts), perItem: r.items ? Math.round(r.starts / r.items) : 0, notesPer100: r.starts ? Math.round((r.notes / r.starts) * 100) : 0 }; });
  const median = (xs: number[]) => { const a = [...xs].sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : 0; };
  const mRate = median(pillarRows.filter((x) => x.starts).map((x) => x.rate)), mNotes = median(pillarRows.filter((x) => x.starts).map((x) => x.notesPer100)), mPer = median(pillarRows.filter((x) => x.starts).map((x) => x.perItem));
  const flag = (x: (typeof pillarRows)[number]) => x.starts > 0 && (x.rate < mRate * 0.8 || x.notesPer100 < mNotes * 0.6 || x.perItem < mPer * 0.6);
  const inPillar = s.items.filter((x) => x.pillar === pillarPick);
  const top = [...inPillar].sort((a, b) => b.starts - a.starts).slice(0, 5);
  const low = [...inPillar].filter((x) => x.starts >= 3).sort((a, b) => a.finishes / a.starts - b.finishes / b.starts).slice(0, 5);

  return (
    <div className="flex min-w-0 max-w-full flex-col gap-8" data-testid="bench-numbers">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-normal">Numbers</h2>
          <p className="mt-1 max-w-2xl text-[15px] text-ink2">Totals and averages only. Nobody is named, there are no cookies, and members never see any of this. We count to understand the site, never to make people stay longer.</p>
        </div>
        <div className="flex gap-2" role="group" aria-label="Time range">{[[7, "7 days"], [30, "30 days"], [365, "12 months"]].map(([d, l]) => <button key={d} type="button" aria-pressed={days === d} className={chipClass(days === d)} onClick={() => setDays(d as number)}>{l}</button>)}</div>
      </div>

      {!real && (
        <div className="border border-dashed border-sienna bg-[#fbf1ea] px-4 py-3 text-[14px] text-sienna" data-testid="numbers-sample">
          <strong className="font-medium">Sample figures.</strong>{" "}
          {!state ? "Checking for the database…" : !state.connected ? "The database isn’t connected yet. Once Supabase is set up, counting starts and real figures replace these." : state.locked ? "The database is connected. Type your private Numbers key to see the real figures." : state.error ?? ""}
          {state?.locked && <span className="mt-2 flex flex-wrap gap-2"><input type="password" value={typed} onChange={(e) => setTyped(e.target.value)} className="min-h-10 border border-line bg-card px-3 text-sm text-ink" aria-label="Numbers key" />
            <button type="button" className={btn.outline} onClick={() => { try { localStorage.setItem(KEY, typed); } catch { /* fine */ } setKey(typed); }}>Show real figures</button></span>}
        </div>
      )}

      <section aria-labelledby="n-members" className="flex flex-col gap-3">
        <h3 id="n-members" className="kicker border-b border-ink pb-2">Members</h3>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Tile label="Members" value={s.members.total} note={`${s.members.new7} new this week · ${s.members.new30} this month`} testid="n-members-total" />
          <Tile label="Joiners" value={s.members.joiner} />
          <Tile label="Classmates" value={s.members.classmate} />
          <Tile label="Fellows and Hosts" value={s.members.fellow + s.members.host} note={`${s.members.host} ${s.members.host === 1 ? "Host" : "Hosts"}`} />
        </div>
      </section>

      <section aria-labelledby="n-visits" className="flex flex-col gap-3">
        <h3 id="n-visits" className="kicker border-b border-ink pb-2">Visits and time</h3>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Tile label="Visits" value={s.visits.toLocaleString("en-GB")} />
          <Tile label="Average visit" value={mins(s.avgVisitSeconds)} note="Time with the page open and in view" />
          <Tile label="Videos per visit" value={s.avgVideosPerVisit} note="Average videos started" />
          <Tile label="Pages per visit" value={s.avgPagesPerVisit} />
        </div>
        <PerDay data={s.perDay} />
        <div className="grid gap-3 md:grid-cols-2"><Bars data={s.sources} label="Arriving from" /><Bars data={s.devices} label="On" /></div>
      </section>

      <section aria-labelledby="n-pillars" className="flex min-w-0 flex-col gap-3">
        <h3 id="n-pillars" className="kicker border-b border-ink pb-2">By pillar</h3>
        <p className="text-[14px] text-ink2">“Per class or work” is fair between pillars that have more or fewer things on them. A marker means that pillar is noticeably behind the others on finishing, notes, or views per item: a hint about where to put the work.</p>
        <div className="w-full max-w-[calc(100vw-2rem)] overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-[14px]" data-testid="n-pillar-table">
            <thead><tr className="border-b border-ink"><th className="py-2 font-medium">Pillar</th><th className="py-2 text-right font-medium">Videos watched</th><th className="py-2 text-right font-medium">Per class or work</th><th className="py-2 text-right font-medium">Finished</th><th className="py-2 text-right font-medium">Time watched</th><th className="py-2 text-right font-medium">Notes</th><th className="py-2 text-right font-medium">Notes per 100 videos</th></tr></thead>
            <tbody>{pillarRows.map((x) => (
              <tr key={x.p.id} className="border-b border-line">
                <td className="py-2"><span className="flex items-center gap-2"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: x.p.colour }} />{x.p.short}{flag(x) && <span className="rounded-[2px] border border-sienna px-1.5 text-[11px] text-sienna" data-testid={`n-flag-${x.p.id}`}>needs attention</span>}</span></td>
                <td className="py-2 text-right tabular-nums">{x.starts}</td><td className="py-2 text-right tabular-nums">{x.perItem}</td>
                <td className="py-2 text-right tabular-nums">{x.rate}%</td><td className="py-2 text-right tabular-nums">{hours(x.watch_seconds)}</td>
                <td className="py-2 text-right tabular-nums">{x.notes}</td><td className="py-2 text-right tabular-nums">{x.notesPer100}</td>
              </tr>))}</tbody>
          </table>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <figure className="flex flex-col gap-2 border border-line bg-card p-4">
            <figcaption className="kicker">By type of video</figcaption>
            <table className="text-[14px]"><thead><tr className="text-left text-muted"><th className="pb-1 font-normal">Type</th><th className="pb-1 text-right font-normal">Started</th><th className="pb-1 text-right font-normal">Finished</th></tr></thead>
              <tbody>{s.types.map((t) => <tr key={t.type} className="border-t border-line"><td className="py-1.5">{TYPE_NAME[t.type] ?? t.type}</td><td className="py-1.5 text-right tabular-nums">{t.starts}</td><td className="py-1.5 text-right tabular-nums">{pct(t.finishes, t.starts)}%</td></tr>)}</tbody></table>
          </figure>
          <figure className="flex flex-col gap-2 border border-line bg-card p-4">
            <figcaption className="kicker">What people do</figcaption>
            <table className="text-[14px]"><tbody>{Object.entries(ACTION_NAME).map(([k, l]) => <tr key={k} className="border-t border-line first:border-t-0"><td className="py-1.5">{l}</td><td className="py-1.5 text-right tabular-nums">{s.actions[k] ?? 0}</td></tr>)}</tbody></table>
          </figure>
        </div>
        <div className="flex flex-col gap-3 border border-line bg-card p-4" data-testid="n-items">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Pillar"><span className="kicker mr-1">Most and least held, in</span>{PILLARS.map((p) => <button key={p.id} type="button" aria-pressed={pillarPick === p.id} className={chipClass(pillarPick === p.id)} onClick={() => setPillarPick(p.id)}>{p.short}</button>)}</div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="min-w-0"><div className="mb-1 text-[13px] text-muted">Watched most</div><ol className="flex flex-col gap-1 text-[14px]">{top.map((x) => <li key={x.item} className="flex justify-between gap-3"><span className="truncate">{titleOf(x.item)}</span><span className="shrink-0 tabular-nums text-ink2">{x.starts}</span></li>)}{!top.length && <li className="text-muted">Nothing watched yet.</li>}</ol></div>
            <div className="min-w-0"><div className="mb-1 text-[13px] text-muted">Finished least (of those started 3+ times)</div><ol className="flex flex-col gap-1 text-[14px]">{low.map((x) => <li key={x.item} className="flex justify-between gap-3"><span className="truncate">{titleOf(x.item)}</span><span className="shrink-0 tabular-nums text-ink2">{pct(x.finishes, x.starts)}%</span></li>)}{!low.length && <li className="text-muted">Not enough yet.</li>}</ol></div>
          </div>
        </div>
      </section>
    </div>
  );
}

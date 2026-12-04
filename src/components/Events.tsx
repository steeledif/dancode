"use client";
// Best in Class Events pages (owner, 4 Dec 2026; see src/lib/events.tsx). Hidden until switched on.
import { count } from "@/lib/counter";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Kicker, btn, chipClass } from "./ui";
import { EVENT_TYPES, PLACES_TEXT, SAMPLE_EVENTS, SAMPLE_INTEREST, SAMPLE_MEMBERS, eventById, priceText, typeOf, useEvents, type BicEvent, type EventTypeId } from "@/lib/events";
import { fullDate } from "@/lib/content";

const PATHS: Record<EventTypeId, ReactNode> = {
  paint: <><path d="M4 20c2-1 3-3 3-5l9-9 3 3-9 9c-2 0-4 1-6 2z" /><path d="m14 8 3 3" /></>,
  poetry: <><path d="M6 4v16M6 4c4 0 8 1 12 4-4 1-8 1-12 0" /><path d="M10 13h6M10 16h4" /></>,
  talk: <><rect x="9" y="3" width="6" height="10" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>,
  move: <><circle cx="12" cy="5" r="2" /><path d="M12 8v6M5 10l7 2 7-2M8 21l4-7 4 7" /></>,
  retreat: <><path d="M3 20 10 8l3 5 2-3 6 10z" /><circle cx="17" cy="5" r="1.5" /></>,
  supper: <><path d="M3 13h18M5 13a7 7 0 0 1 14 0M12 6v-2M4 17h16" /></>,
  walk: <><circle cx="13" cy="4" r="2" /><path d="m9 21 2-7 3 3v4M11 14l1-5 4 3 3 1M12 9l-4 2-1 4" /></>,
  club: <><path d="M4 6c3-1 5-1 8 1 3-2 5-2 8-1v12c-3-1-5-1-8 1-3-2-5-2-8-1zM12 7v12" /></>,
  workshop: <><path d="M14 4l6 6-3 3-6-6zM11 7 4 14l2 2M8 18l-2 2M13 13l-6 6" /></>,
  screening: <><rect x="3" y="6" width="18" height="12" rx="1" /><path d="m10 9 5 3-5 3z" /></>,
  online: <><rect x="3" y="5" width="18" height="12" rx="1" /><path d="M8 21h8M12 17v4" /></>,
};
export function TypeIcon({ id, size = 22 }: { id: EventTypeId; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PATHS[id]}</svg>;
}

function DateBlock({ e }: { e: BicEvent }) {
  const d = new Date(e.date + "T12:00:00Z");
  return (
    <div className="flex w-16 shrink-0 flex-col items-center border border-line bg-card" aria-hidden="true">
      <span className="w-full py-0.5 text-center font-sans text-[10px] uppercase tracking-[0.14em] text-white" style={{ background: typeOf(e.type).colour }}>{d.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" })}</span>
      <span className="font-serif text-[28px] leading-tight">{d.getUTCDate()}</span>
      <span className="pb-1 text-[10px] text-muted">{d.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" })}</span>
    </div>
  );
}
const when = (e: BicEvent) => `${fullDate(e.date)}${e.nights ? `, ${e.nights} nights` : `, ${e.time}${e.ends ? `–${e.ends}` : ""}`}`;

/** Before events open: the teaser, and "tell me when events start near me". */
export function EventsTeaser() {
  const ev = useEvents();
  const [town, setTown] = useState("");
  const [types, setTypes] = useState<EventTypeId[]>([]);
  const [err, setErr] = useState("");
  const send = () => {
    if (!town.trim()) return setErr("Tell us your town, or choose Online.");
    if (!types.length) return setErr("Choose at least one kind of event.");
    ev.set({ interest: { town: town.trim(), types, date: new Date().toISOString().slice(0, 10) } }); setErr("");
    count("event_interest", { item: town.trim().toLowerCase(), kind: types.join(",") });
  };
  return (
    <div className="flex flex-col gap-10">
      <header className="max-w-[720px]">
        <Kicker className="mb-3">Best in Class Events · coming</Kicker>
        <h1 className="mb-4 font-serif text-[clamp(38px,6vw,60px)] font-normal leading-[1.03] tracking-[-0.02em]">Off the screen, into the room.</h1>
        <p className="font-serif text-[20px] leading-relaxed text-ink2">Small, well-run gatherings: painting, poetry, talks, yoga, suppers, walks and weekend retreats, each tied to what we’re reading. What you make there comes back with you, into your Studio and your book. Events begin once there are enough of us to fill a room.</p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="event-types">
        {EVENT_TYPES.filter((t) => t.core).map((t) => (
          <li key={t.id} className="flex gap-3 border border-line bg-card p-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white" style={{ background: t.colour }}><TypeIcon id={t.id} /></span>
            <span><span className="block font-serif text-xl">{t.name}</span><span className="block text-[14px] text-ink2">{t.line}</span></span>
          </li>
        ))}
        <li className="flex items-center border border-dashed border-line p-4 text-[14px] text-muted">And supper clubs, walking seminars, book clubs in person, making workshops, screenings, and online live events.</li>
      </ul>
      <section className="max-w-[720px] border border-line bg-sheet p-6" aria-labelledby="interest-h" data-testid="event-interest">
        <h2 id="interest-h" className="font-serif text-[26px] font-normal">Tell me when events start near me</h2>
        {ev.interest ? (
          <div className="mt-3 flex flex-col gap-2 text-[15px] text-ink2" data-testid="event-interest-done">
            <p>Thank you. We’ll let you know once when events begin in <strong className="font-medium">{ev.interest.town}</strong>, for {ev.interest.types.map((t) => typeOf(t).name.toLowerCase()).join(", ")}. Nothing else.</p>
            <button type="button" className={`${btn.quiet} self-start text-[13px]`} onClick={() => ev.set({ interest: null })}>Change or remove this</button>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-4">
            <label className="flex max-w-sm flex-col gap-1 text-xs font-medium text-ink2">Your town or city
              <input className="min-h-11 border border-line bg-card px-3 text-[15px] font-normal" value={town} onChange={(e) => setTown(e.target.value)} placeholder="for example Leeds, or Online" data-testid="event-town" /></label>
            <div className="flex flex-col gap-2"><span className="text-xs font-medium text-ink2">What would you enjoy?</span>
              <div className="flex flex-wrap gap-2">{EVENT_TYPES.map((t) => <button key={t.id} type="button" aria-pressed={types.includes(t.id)} className={chipClass(types.includes(t.id))} data-testid={`event-type-${t.id}`} onClick={() => setTypes(types.includes(t.id) ? types.filter((x) => x !== t.id) : [...types, t.id])}>{t.name}</button>)}</div></div>
            {err && <p className="text-[13px] text-sienna" role="alert">{err}</p>}
            <button type="button" className={`${btn.primary} self-start`} onClick={send} data-testid="event-interest-send">Let me know</button>
            <p className="text-[12px] text-muted">Kept in this browser for now; once accounts arrive it goes with your account. One message when events start near you, and that’s all.</p>
          </div>
        )}
      </section>
    </div>
  );
}

/** The Events page: the teaser until events open, the full listing once they do (or in the owner's preview). */
export function EventsHome() {
  const ev = useEvents();
  const [type, setType] = useState<EventTypeId | "all">("all");
  const [where, setWhere] = useState<"all" | "online" | string>("all");
  if (!ev.ready) return null;
  if (!ev.open) return <EventsTeaser />;
  const towns = [...new Set(SAMPLE_EVENTS.filter((e) => !e.online).map((e) => e.town))];
  const list = SAMPLE_EVENTS.filter((e) => (type === "all" || e.type === type) && (where === "all" || (where === "online" ? e.online : e.town === where))).sort((a, b) => a.date.localeCompare(b.date));
  return (
    <div className="flex flex-col gap-8">
      {!ev.live && <p className="border border-dashed border-sienna bg-[#fbf1ea] px-4 py-3 text-[14px] text-sienna" data-testid="events-preview-note">Preview: only you can see this, in this browser. Members still see “Events are coming”. Switch it on from the Curator’s Bench.</p>}
      <header className="max-w-[720px]">
        <Kicker className="mb-3">Best in Class Events</Kicker>
        <h1 className="mb-3 font-serif text-[clamp(38px,6vw,60px)] font-normal leading-[1.03] tracking-[-0.02em]">Off the screen, into the room.</h1>
        <p className="font-serif text-[19px] leading-relaxed text-ink2">Painting, poetry, talks, yoga, suppers, walks and retreats, each tied to what we’re reading. Classmates and Fellows can book some events a few days early.</p>
      </header>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Type of event"><button type="button" aria-pressed={type === "all"} className={chipClass(type === "all")} onClick={() => setType("all")}>All</button>
          {EVENT_TYPES.filter((t) => SAMPLE_EVENTS.some((e) => e.type === t.id)).map((t) => <button key={t.id} type="button" aria-pressed={type === t.id} className={chipClass(type === t.id)} onClick={() => setType(t.id)}>{t.name}</button>)}</div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Where"><span className="text-xs text-muted">Where</span>
          {[["all", "Anywhere"], ...towns.map((t) => [t, t]), ["online", "Online"]].map(([k, l]) => <button key={k} type="button" aria-pressed={where === k} className={chipClass(where === k)} onClick={() => setWhere(k)}>{l}</button>)}</div>
      </div>
      <ul className="grid gap-4 md:grid-cols-2" data-testid="events-list">
        {list.map((e) => { const t = typeOf(e.type); return (
          <li key={e.id}>
            <Link href={`/events/${e.id}`} className="flex h-full gap-4 border border-line bg-card p-4 no-underline hover:bg-hover" data-testid={`event-${e.id}`}>
              <DateBlock e={e} />
              <span className="flex min-w-0 flex-col gap-1">
                <span className="flex items-center gap-1.5 text-[12px] font-medium uppercase tracking-[0.12em]" style={{ color: t.colour }}><TypeIcon id={e.type} size={16} />{t.name}</span>
                <span className="font-serif text-[22px] leading-tight text-ink">{e.title}</span>
                <span className="text-[14px] text-ink2">{e.online ? "Online" : `${e.place}, ${e.town}`}</span>
                <span className="mt-1 flex flex-wrap gap-x-3 text-[13px] text-muted"><span>{priceText(e.price)}</span><span>{PLACES_TEXT[e.places]}</span>{e.earlyFor && <span>Early booking for {e.earlyFor}s</span>}</span>
              </span>
            </Link>
          </li>
        ); })}
        {!list.length && <li className="text-muted">Nothing here yet. Try another type or place.</li>}
      </ul>
      <p className="text-[13px] text-muted">All events shown are samples. No attendance counts, ever: just whether there’s room.</p>
    </div>
  );
}

export function EventPage({ id }: { id: string }) {
  const ev = useEvents();
  const e = eventById(id);
  if (!ev.ready) return null;
  if (!ev.open || !e) return <EventsTeaser />;
  const t = typeOf(e.type);
  const saved = ev.saved.includes(e.id);
  return (
    <article className="flex flex-col gap-8" data-testid="event-page">
      <Link href="/events" className="text-[13px] text-muted hover:text-ink">← All events</Link>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <DateBlock e={e} />
        <div>
          <span className="mb-2 flex items-center gap-1.5 text-[12px] font-medium uppercase tracking-[0.12em]" style={{ color: t.colour }}><TypeIcon id={e.type} size={16} />{t.name}</span>
          <h1 className="font-serif text-[clamp(34px,5vw,52px)] font-normal leading-[1.05]">{e.title}</h1>
          <p className="mt-2 text-[16px] text-ink2">{when(e)} · {e.online ? "Online" : `${e.place}, ${e.town}`} · hosted by {e.host}</p>
        </div>
      </header>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-7">
          <p className="font-serif text-[20px] leading-relaxed">{e.summary}</p>
          <section><h2 className="kicker mb-3">What happens</h2><ol className="flex flex-col border-t border-line">{e.plan.map(([a, b]) => <li key={a} className="flex gap-4 border-b border-line py-2.5"><span className="w-20 shrink-0 text-[14px] text-muted">{a}</span><span className="text-[15px]">{b}</span></li>)}</ol></section>
          <section><h2 className="kicker mb-3">What to bring</h2><ul className="list-disc pl-5 text-[15px] text-ink2">{e.bring.map((x) => <li key={x}>{x}</li>)}</ul></section>
          <section><h2 className="kicker mb-3">Access</h2><ul className="list-disc pl-5 text-[15px] text-ink2">{e.access.map((x) => <li key={x}>{x}</li>)}</ul></section>
          <section className="border-t border-line pt-5"><h2 className="kicker mb-2">After the evening</h2><p className="text-[15px] text-ink2">Photos, and any poems or sketches people choose to share, appear here afterwards. Your Studio will ask if you’d like to write about it.</p></section>
        </div>
        <aside className="flex flex-col gap-3 self-start border border-line bg-card p-5" data-testid="event-book">
          <div className="font-serif text-3xl">{priceText(e.price)}</div>
          <div className="text-[14px] text-ink2">{PLACES_TEXT[e.places]}</div>
          {e.earlyFor && <div className="text-[13px] text-muted">{e.earlyFor}s and Fellows can book a few days early.</div>}
          <button type="button" className={`${btn.primary} cursor-not-allowed opacity-50`} disabled>Book a place</button>
          <span className="text-[12px] text-muted">Booking opens soon. Free cancellation up to 7 days before (to be confirmed).</span>
          <button type="button" aria-pressed={saved} className={btn.outline} onClick={() => ev.toggleSaved(e.id)} data-testid="event-save">{saved ? "Saved to Your events ✓" : "Save to Your events"}</button>
        </aside>
      </div>
    </article>
  );
}

/** "Your events" in My Studio, shown once events are open (or in preview). */
export function YourEvents() {
  const ev = useEvents();
  if (!ev.ready || !ev.open) return null;
  const mine = SAMPLE_EVENTS.filter((e) => ev.saved.includes(e.id));
  return (
    <section className="mb-8 border border-line bg-card p-5" data-testid="your-events">
      <div className="flex items-baseline justify-between gap-3"><h2 className="font-serif text-xl font-normal">Your events</h2><Link href="/events" className="text-[14px] text-green underline underline-offset-4">See what’s on</Link></div>
      {mine.length ? <ul className="mt-3 flex flex-col gap-2">{mine.map((e) => <li key={e.id} className="flex flex-wrap items-baseline gap-x-3 text-[15px]"><Link href={`/events/${e.id}`} className="text-ink underline underline-offset-4">{e.title}</Link><span className="text-[13px] text-muted">{when(e)} · {e.town}</span></li>)}</ul>
        : <p className="mt-2 text-[14px] text-muted">Nothing saved yet. Events you book or save show here, and the ones you went to can become a chapter in your book.</p>}
    </section>
  );
}

/** The footer link: "Events · coming" (the teaser) until they open, then "Events". */
export function EventsFooterLink({ className }: { className: string }) {
  const ev = useEvents();
  if (!ev.ready) return null;
  return <Link href="/events" className={className}>{ev.open ? "Events" : <>Events <span className="text-[12px] text-muted">· coming</span></>}</Link>;
}

/** The owner's switch and progress, on the Curator's Bench. */
export function EventsBench() {
  const ev = useEvents();
  const interested = SAMPLE_INTEREST.reduce((t, x) => t + x.n, 0) + (ev.interest ? 1 : 0);
  const towns = [...SAMPLE_INTEREST.map((x) => ({ ...x })), ...(ev.interest ? [{ town: ev.interest.town, types: ev.interest.types, n: 1 }] : [])]
    .reduce<{ town: string; n: number; types: Record<string, number> }[]>((acc, x) => { const t = acc.find((a) => a.town.toLowerCase() === x.town.toLowerCase()) ?? (acc.push({ town: x.town, n: 0, types: {} }), acc[acc.length - 1]); t.n += x.n; x.types.forEach((k) => (t.types[k] = (t.types[k] ?? 0) + x.n)); return acc; }, [])
    .sort((a, b) => b.n - a.n);
  const pct = Math.min(100, Math.round((SAMPLE_MEMBERS / ev.threshold) * 100));
  return (
    <div className="flex flex-col gap-8" data-testid="bench-events">
      <div>
        <h2 className="font-serif text-2xl font-normal">Events</h2>
        <p className="mt-1 max-w-2xl text-[15px] text-ink2">Events stay hidden until you switch them on. Until then, members see only “Events are coming” and can say where they’d like one. Figures below are samples until accounts are connected.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-3 border border-line bg-card p-5">
          <div className="kicker">Launch number</div>
          <label className="flex flex-col gap-1 text-xs font-medium text-ink2">Open events once membership reaches
            <input type="number" min={10} step={10} value={ev.threshold} onChange={(e) => ev.set({ threshold: Math.max(10, Number(e.target.value) || 0) })} className="min-h-10 w-40 border border-line bg-card px-3 text-sm" data-testid="events-threshold" /></label>
          <div className="h-2 w-full bg-line" aria-hidden="true"><div className="h-full bg-green" style={{ width: `${pct}%` }} /></div>
          <p className="text-[14px] text-ink2" data-testid="events-progress">{SAMPLE_MEMBERS} members of {ev.threshold} ({pct}%) · {interested} people interested</p>
          <label className="flex flex-col gap-1 text-xs font-medium text-ink2">…or once one town has this many interested
            <input type="number" min={5} step={5} value={ev.cityThreshold} onChange={(e) => ev.set({ cityThreshold: Math.max(5, Number(e.target.value) || 0) })} className="min-h-10 w-40 border border-line bg-card px-3 text-sm" /></label>
        </div>
        <div className="flex flex-col gap-3 border border-line bg-card p-5">
          <div className="kicker">The switch</div>
          <label className="flex items-start gap-3 text-[15px]"><input type="checkbox" checked={ev.preview} onChange={(e) => ev.set({ preview: e.target.checked })} className="mt-1 h-5 w-5 accent-[#1B4332]" data-testid="events-preview" />
            <span>Preview events in this browser<span className="block text-[13px] text-muted">See the full Events pages as members will, without anyone else seeing them.</span></span></label>
          <label className="flex items-start gap-3 text-[15px]"><input type="checkbox" checked={ev.live} onChange={(e) => { if (!e.target.checked || confirm("Open Events for everyone? Members who said they’re interested get one email.")) ev.set({ live: e.target.checked }); }} className="mt-1 h-5 w-5 accent-[#1B4332]" data-testid="events-live" />
            <span>Open Events for everyone<span className="block text-[13px] text-muted">Until accounts and the database are connected, this only changes this browser.</span></span></label>
          <Link href="/events" className="text-[14px] text-green underline underline-offset-4">Open the Events page →</Link>
        </div>
      </div>
      <div>
        <div className="kicker mb-3">Where people want events</div>
        <table className="w-full text-left text-[14px]"><thead><tr className="border-b border-ink"><th className="py-2 font-medium">Town</th><th className="py-2 font-medium">Interested</th><th className="py-2 font-medium">Most wanted</th></tr></thead>
          <tbody>{towns.map((t) => <tr key={t.town} className="border-b border-line"><td className="py-2">{t.town}{t.n >= ev.cityThreshold && <span className="ml-2 text-[12px] text-green">ready</span>}</td><td className="py-2">{t.n}</td><td className="py-2 text-ink2">{Object.entries(t.types).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => typeOf(k as EventTypeId).name).join(", ")}</td></tr>)}</tbody></table>
      </div>
    </div>
  );
}

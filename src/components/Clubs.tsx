"use client";
// Book club screens (owner, 4 Dec 2026; ARCHITECTURE §22a). No likes, counts, read ticks or chat.
import Link from "next/link";
import { useState } from "react";
import { Kicker, PillarGlyph, btn, chipClass } from "./ui";
import { useStudio } from "@/lib/studio";
import { EDITORIALS, MEMBERS, RUNNING, SERIES, WORKS, dayMonth, fullDate, pillarOf } from "@/lib/content";
import {
  ANSWER_MIN, CIRCLES_FROM, CIRCLE_SIZE, MIN_MEMBERS, PACE, REPLY_MIN, YOU_ID,
  memberCount, memberName, readingName, sampleAnswers, sessionsOf, useClubs, type Club, type Reading,
} from "@/lib/clubs";

const input = "min-h-10 border border-line bg-card px-3 text-sm";
const label = "flex flex-col gap-1 text-xs font-medium text-ink2";

function ClubCard({ c, mine }: { c: Club; mine: boolean }) {
  const n = memberCount(c);
  return (
    <li className="flex flex-col gap-2 border border-line bg-card p-5">
      <span className="flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
        <span>{c.editorial ? "Run by the editor" : `Hosted by ${memberName(c.host)}`}</span><span>·</span><span>{c.open ? "Open" : "Closed, by invitation"}</span>
      </span>
      <Link href={`/clubs/${c.id}`} className="font-serif text-xl leading-snug hover:underline hover:underline-offset-4">{c.name}</Link>
      <p className="text-[14px] text-ink2">{c.about}</p>
      <p className="text-[13px] text-muted">Reading {readingName(c.reading)} · {PACE[c.pace].toLowerCase()} · {n} {n === 1 ? "member" : "members"}{c.circles && n > CIRCLES_FROM ? `, in circles of about ${CIRCLE_SIZE}` : ""}</p>
      <Link href={`/clubs/${c.id}`} className={`${mine ? btn.primary : btn.outline} mt-auto self-start`}>{mine ? "Open the club" : c.open ? "Look inside" : "About this club"}</Link>
    </li>
  );
}

export function ClubsHome() {
  const k = useClubs();
  const { classmate } = useStudio();
  const may = classmate || k.preview;
  const [starting, setStarting] = useState(false);
  if (!k.ready) return null;
  const ed = k.clubs.find((c) => c.editorial)!;
  const mine = k.clubs.filter((c) => !c.editorial && k.isMember(c));
  const open = k.clubs.filter((c) => !c.editorial && c.open && !k.isMember(c));
  return (
    <div className="flex flex-col gap-12">
      <section className="grid gap-6 border border-line bg-sheet p-6 sm:p-8 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:items-center">
        <div>
          <div className="kicker mb-2 !text-green">The Editorial Book Club · Issue {RUNNING.issue}</div>
          <h2 className="mb-2 font-serif text-[clamp(26px,3vw,34px)] font-normal leading-tight">{RUNNING.title}</h2>
          <p className="mb-1 font-serif text-lg italic text-green">{RUNNING.question}</p>
          <p className="text-[15px] text-ink2">Read this issue together, chapter by chapter, with the editor. Open to everyone. Each chapter has one question: write your answer first, then see everyone else’s.</p>
        </div>
        <div className="flex flex-col gap-3 md:items-end">
          <span className="text-[13px] text-muted">{PACE[ed.pace]} · {memberCount(ed)} reading along</span>
          <Link href="/clubs/editorial" className={btn.primary}>{k.isMember(ed) ? "Open the club" : "Join and open"}</Link>
        </div>
      </section>

      <section>
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3 border-b border-ink pb-2.5">
          <h2 className="font-serif text-2xl font-normal">Your clubs</h2>
          {may ? <button type="button" className={btn.outline} onClick={() => setStarting(!starting)}>{starting ? "Close" : "Start a club"}</button>
            : <span className="text-[13px] text-muted">Starting a club opens at Classmate. <button type="button" className="text-green underline underline-offset-4" onClick={() => k.setPreview(true)}>Try it as a Classmate (preview)</button></span>}
        </div>
        {!classmate && k.preview && <p className="mb-3 text-[13px] text-muted">Previewing as a Classmate. <button type="button" className="underline underline-offset-4" onClick={() => k.setPreview(false)}>Stop previewing</button></p>}
        {starting && <StartClub onDone={() => setStarting(false)} />}
        {mine.length ? <ul className="grid gap-5 md:grid-cols-2">{mine.map((c) => <ClubCard key={c.id} c={c} mine />)}</ul>
          : <p className="py-3 font-serif italic text-muted">You’re not in a member club yet. Join an open one below, or start your own.</p>}
      </section>

      <section>
        <h2 className="mb-3 border-b border-ink pb-2.5 font-serif text-2xl font-normal">Open clubs</h2>
        <ul className="grid gap-5 md:grid-cols-2">{open.map((c) => <ClubCard key={c.id} c={c} mine={false} />)}</ul>
        <p className="mt-4 text-[13px] text-muted">Closed clubs aren’t listed; their hosts invite people. Every club, open or closed, has at least {MIN_MEMBERS} members.</p>
      </section>
    </div>
  );
}

function StartClub({ onDone }: { onDone: () => void }) {
  const k = useClubs();
  const [f, setF] = useState({ name: "", about: "", kind: "issue" as Reading["kind"], issue: RUNNING.id, series: SERIES[0]?.id ?? "", works: [] as string[], pace: "fortnight" as Club["pace"], open: true, circles: false, invite: [] as string[] });
  const [msg, setMsg] = useState("");
  const set = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p }));
  const reading: Reading = f.kind === "issue" ? { kind: "issue", id: f.issue } : f.kind === "series" ? { kind: "series", id: f.series } : { kind: "works", ids: f.works };
  const go = () => {
    if (!f.name.trim()) return setMsg("Give the club a name.");
    if (f.kind === "works" && f.works.length < 2) return setMsg("Choose at least two works.");
    const id = k.create({ name: f.name.trim(), about: f.about.trim(), open: f.open, members: f.invite, reading, pace: f.pace, circles: f.circles });
    window.location.href = `/clubs/${id}`; onDone();
  };
  return (
    <div className="mb-6 grid gap-4 border border-line bg-sheet p-5 md:grid-cols-2">
      <label className={label}>Name<input className={input} value={f.name} onChange={(e) => set({ name: e.target.value })} placeholder="for example Thursday Thinkers" /></label>
      <label className={label}>One line about it<input className={input} value={f.about} onChange={(e) => set({ about: e.target.value })} placeholder="Who it’s for, and the spirit of it" /></label>
      <div className="flex flex-col gap-2 md:col-span-2">
        <span className="text-xs font-medium text-ink2">What you’ll read</span>
        <div className="flex flex-wrap gap-2">{([["issue", "An issue"], ["series", "A Fellow’s series"], ["works", "Chosen works"]] as const).map(([v, l]) => <button key={v} type="button" aria-pressed={f.kind === v} className={chipClass(f.kind === v)} onClick={() => set({ kind: v })}>{l}</button>)}</div>
        {f.kind === "issue" && <select className={input} value={f.issue} onChange={(e) => set({ issue: e.target.value })} aria-label="Which issue">{EDITORIALS.map((e) => <option key={e.id} value={e.id}>Issue {e.issue}: {e.title}{e.status === "running" ? " (this issue)" : ""}</option>)}</select>}
        {f.kind === "series" && <select className={input} value={f.series} onChange={(e) => set({ series: e.target.value })} aria-label="Which series">{SERIES.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</select>}
        {f.kind === "works" && <div className="flex flex-wrap gap-2">{Object.values(WORKS).map((w) => { const on = f.works.includes(w.id); return <button key={w.id} type="button" aria-pressed={on} className={`${chipClass(on)} inline-flex items-center gap-1.5`} onClick={() => set({ works: on ? f.works.filter((x) => x !== w.id) : [...f.works, w.id].slice(0, 8) })}><PillarGlyph id={w.pillar} size={8} />{w.title.split(":")[0].slice(0, 34)}</button>; })}</div>}
      </div>
      <label className={label}>Pace<select className={input} value={f.pace} onChange={(e) => set({ pace: e.target.value as Club["pace"] })}>{Object.entries(PACE).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
      <div className="flex flex-col gap-2"><span className="text-xs font-medium text-ink2">Who can join</span>
        <div className="flex gap-2"><button type="button" aria-pressed={f.open} className={chipClass(f.open)} onClick={() => set({ open: true })}>Open: listed, anyone can join</button><button type="button" aria-pressed={!f.open} className={chipClass(!f.open)} onClick={() => set({ open: false })}>Closed: by invitation</button></div></div>
      <div className="flex flex-col gap-2 md:col-span-2"><span className="text-xs font-medium text-ink2">Invite members (a club needs at least {MIN_MEMBERS} people, you included)</span>
        <div className="flex flex-wrap gap-2">{MEMBERS.map((m) => { const on = f.invite.includes(m.id); return <button key={m.id} type="button" aria-pressed={on} className={chipClass(on)} onClick={() => set({ invite: on ? f.invite.filter((x) => x !== m.id) : [...f.invite, m.id] })}>{m.name}</button>; })}</div></div>
      <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" checked={f.circles} onChange={(e) => set({ circles: e.target.checked })} className="h-4 w-4 accent-[#1B4332]" />Split into circles of about {CIRCLE_SIZE} once the club passes {CIRCLES_FROM} people (everyone reads the same thing; each circle talks in its own space)</label>
      <div className="flex flex-wrap items-center gap-3 md:col-span-2">
        <button type="button" className={btn.primary} onClick={go}>Start the club</button>
        {msg && <span className="text-sm text-sienna" role="alert">{msg}</span>}
        <span className="text-[13px] text-muted">{1 + f.invite.length < MIN_MEMBERS ? `It opens once ${MIN_MEMBERS - 1 - f.invite.length} more ${MIN_MEMBERS - 1 - f.invite.length === 1 ? "person joins" : "people join"}.` : "Ready to begin."}</span>
      </div>
    </div>
  );
}

export function ClubSpace({ id }: { id: string }) {
  const k = useClubs();
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState("");
  const [reply, setReply] = useState("");
  const [msg, setMsg] = useState("");
  const [circle, setCircle] = useState(0);
  if (!k.ready) return null;
  const c = k.club(id);
  if (!c) return <p className="font-serif text-lg">This club doesn’t exist, or it’s closed to you. <Link href="/clubs" className="text-green underline underline-offset-4">All book clubs</Link></p>;
  const member = k.isMember(c);
  const sessions = sessionsOf(c);
  const s = sessions[Math.min(i, sessions.length - 1)];
  const n = memberCount(c);
  const waiting = !c.editorial && c.members.length < MIN_MEMBERS && !c.extra;
  const circles = c.circles && n > CIRCLES_FROM ? Math.ceil(n / CIRCLE_SIZE) : 0;
  const key = `${c.id}:${s?.n ?? 0}${circles ? `:c${circle}` : ""}`;
  const mine = k.answers[`${c.id}:${s?.n ?? 0}`];
  const guide = c.reading.kind === "issue" ? `/guides/${c.reading.id}` : null;
  const opens = (j: number) => { const d = new Date(c.start + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + j * (c.pace === "week" ? 7 : c.pace === "fortnight" ? 14 : 30)); return d.toISOString().slice(0, 10); };

  return (
    <div className="flex flex-col gap-8">
      <Link href="/clubs" className="text-[13px] text-muted hover:text-ink">← All book clubs</Link>
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <Kicker className="mb-2">{c.editorial ? "Run by the editor" : `Hosted by ${memberName(c.host)}`} · {c.open ? "Open" : "Closed"}</Kicker>
          <h1 className="font-serif text-[clamp(30px,4vw,44px)] font-normal leading-tight">{c.name}</h1>
          <p className="mt-2 text-[15px] text-ink2">{c.about}</p>
          <p className="mt-2 text-[13px] text-muted">Reading {readingName(c.reading)} · {PACE[c.pace].toLowerCase()} · started {fullDate(c.start)} · {n} {n === 1 ? "member" : "members"}</p>
        </div>
        <div className="flex flex-col items-start gap-2 md:items-end">
          {member ? <button type="button" className="text-[13px] text-muted underline underline-offset-4 hover:text-ink" onClick={() => k.leave(c.id)}>Leave the club</button>
            : c.open ? <button type="button" className={btn.primary} onClick={() => k.join(c.id)}>Join the club</button>
            : <span className="text-[13px] text-muted">Closed: the host invites people.</span>}
          {guide && <Link href={guide} className="text-[13px] text-green underline underline-offset-4">Printable study guide</Link>}
          {c.editorial && <Link href="/classroom/live/editorial" className="text-[13px] text-green underline underline-offset-4">This issue’s live class</Link>}
        </div>
      </header>

      {waiting && <p className="border border-line bg-sheet px-5 py-4 text-[15px] text-ink2">This club opens once it has {MIN_MEMBERS} members ({c.members.length} so far). Invite people below.</p>}

      <section aria-label="Sessions">
        <div className="mb-3 flex flex-wrap gap-2">
          {sessions.map((x, j) => <button key={x.n} type="button" aria-pressed={j === i} className={chipClass(j === i)} onClick={() => { setI(j); setMsg(""); }}>Session {x.n} · {dayMonth(opens(j))}</button>)}
        </div>
        {s && (
          <div className="border border-line p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-normal">{s.title}</h2>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[14px]">{s.works.map((w) => <Link key={w.id} href={w.href} className="flex items-center gap-1.5 underline underline-offset-4" style={{ color: pillarOf(w.pillar).colour }}><PillarGlyph id={w.pillar} size={9} />{w.title} <span className="text-muted">({w.by})</span></Link>)}</div>
            <p className="mt-5 font-serif text-xl italic text-green">{s.question}</p>

            {!member ? <p className="mt-4 text-[15px] text-ink2">{c.open ? "Join the club to answer and to read what members wrote." : "Only members can see the answers."}</p> : !mine ? (
              <div className="mt-4">
                <p className="mb-2 text-[14px] text-ink2">Write your answer first; the club’s answers open once you have.</p>
                <textarea value={answer} onChange={(e) => { setAnswer(e.target.value); setMsg(""); }} aria-label="Your answer" className="min-h-36 w-full resize-y border border-line bg-card px-4 py-3 font-serif text-[17px]" placeholder="I think…" />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                  <span className={`text-[13px] tabular-nums ${k.words(answer) >= ANSWER_MIN ? "text-green" : "text-muted"}`}>{k.words(answer)} of at least {ANSWER_MIN} words</span>
                  <button type="button" className={btn.primary} disabled={k.words(answer) < ANSWER_MIN} onClick={() => { const p = k.answer(`${c.id}:${s.n}`, answer); if (p) setMsg(p); else setAnswer(""); }}>Keep my answer and see the club’s</button>
                </div>
              </div>
            ) : (
              <div className="mt-5 flex flex-col gap-5">
                {circles > 0 && (
                  <div className="flex flex-wrap items-center gap-2 text-[13px]"><span className="text-muted">Your circle</span>{Array.from({ length: Math.min(circles, 6) }, (_, j) => <button key={j} type="button" aria-pressed={circle === j} className={chipClass(circle === j)} onClick={() => setCircle(j)}>Circle {j + 1}</button>)}<span className="text-muted">· everyone reads the same thing; each circle talks in its own space</span></div>
                )}
                <div className="border-l-4 border-green bg-card px-5 py-4"><div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-green">Your answer</div><p className="whitespace-pre-line font-serif text-[17px] leading-relaxed">{mine}</p></div>
                <div className="grid gap-4 md:grid-cols-2">
                  {sampleAnswers(c, s.n + circle).map((a) => (
                    <figure key={a.by} className="border border-line bg-card p-5"><blockquote className="font-serif text-[16px] leading-relaxed text-ink2">{a.text}</blockquote><figcaption className="mt-2 text-[13px] text-muted">{memberName(a.by)}</figcaption></figure>
                  ))}
                </div>
                <div>
                  <Kicker className="mb-2">Replies</Kicker>
                  {(k.replies[key] ?? []).map((r, j) => <div key={j} className="mb-3 border-b border-line pb-3"><div className="mb-1 text-[13px] text-muted">{memberName(r.by)} · {dayMonth(r.date)}</div><p className="whitespace-pre-line font-serif text-[16px] leading-relaxed">{r.text}</p></div>)}
                  <textarea value={reply} onChange={(e) => { setReply(e.target.value); setMsg(""); }} aria-label="Write a reply" className="min-h-28 w-full resize-y border border-line bg-card px-4 py-3 font-serif text-[16px]" placeholder="Respond to what someone wrote, or add a passage that helped you." />
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                    <span className={`text-[13px] tabular-nums ${k.words(reply) >= REPLY_MIN ? "text-green" : "text-muted"}`}>{k.words(reply)} of at least {REPLY_MIN} words</span>
                    <button type="button" className={btn.outline} disabled={k.words(reply) < REPLY_MIN} onClick={() => { const p = k.reply(key, reply); if (p) setMsg(p); else setReply(""); }}>Add my reply</button>
                  </div>
                </div>
              </div>
            )}
            {msg && <p className="mt-2 text-sm text-sienna" role="alert">{msg}</p>}
          </div>
        )}
      </section>

      <section aria-label="Members">
        <Kicker className="mb-2">Members</Kicker>
        <p className="text-[15px] text-ink2">{c.members.map((m, j) => <span key={m}>{j ? ", " : ""}{m === YOU_ID ? "You" : <Link href={`/members/${m}`} className="underline underline-offset-4">{memberName(m)}</Link>}</span>)}{c.extra ? ` and ${c.extra} others` : ""}.</p>
        {member && !c.editorial && c.host === YOU_ID && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px]"><span className="text-muted">Invite</span>{MEMBERS.filter((m) => !c.members.includes(m.id)).map((m) => <button key={m.id} type="button" className={chipClass(false)} onClick={() => k.invite(c.id, m.id)}>{m.name}</button>)}
            <label className="ml-2 flex items-center gap-2"><input type="checkbox" checked={c.circles} onChange={(e) => k.setCircles(c.id, e.target.checked)} className="h-4 w-4 accent-[#1B4332]" />Circles past {CIRCLES_FROM}</label></div>
        )}
      </section>
      <p className="text-[13px] text-muted">No likes, counts or read receipts. Kept in this browser until accounts arrive; the other members are samples.</p>
    </div>
  );
}

export const CLUB_ISSUES = EDITORIALS;

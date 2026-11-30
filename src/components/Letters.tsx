"use client";
// Letters screens: laid out as letters, not chat. No read ticks, typing dots or unread counts.
import Link from "next/link";
import { useState } from "react";
import { Kicker, btn } from "./ui";
import { useStudio } from "@/lib/studio";
import { dayMonth } from "@/lib/content";
import { FIRST_MIN, FIRST_PER_DAY, REPLY_MIN, memberOf, useLetters, words } from "@/lib/letters";

const REASONS = ["Unkind or harassing", "Unwanted or spam", "Not safe", "Something else"];

function useMayStart() {
  const { classmate } = useStudio();
  const l = useLetters();
  return { may: classmate || l.preview, classmate, l };
}

/** The list of letters, with Letters on/off and blocked members. */
export function LettersList() {
  const { may, classmate, l } = useMayStart();
  if (!l.ready) return null;
  const requests = l.threads.filter((t) => t.status === "request" && !t.startedByMe);
  const rest = l.threads.filter((t) => !(t.status === "request" && !t.startedByMe));
  const row = (t: (typeof l.threads)[number]) => {
    const m = memberOf(t.with)!; const last = t.letters[t.letters.length - 1];
    return (
      <li key={t.id}>
        <Link href={`/letters/${m.id}`} className="block border-b border-line py-4 hover:bg-hover">
          <span className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-serif text-xl">{m.name}</span>
            <span className="text-xs text-muted">{t.status === "request" && t.startedByMe ? "Waiting for a reply" : t.status === "declined" ? "Not taking your letters" : `Last letter ${dayMonth(last.date)}`}</span>
          </span>
          <span className="mt-1 line-clamp-2 font-serif text-[15px] italic text-ink2">{last.from === "me" ? "You: " : ""}{last.text}</span>
        </Link>
      </li>
    );
  };
  return (
    <div className="flex flex-col gap-10">
      {!may && <p className="border border-line bg-sheet px-5 py-4 text-[15px] text-ink2">Starting letters opens when you become a Classmate. You can always reply to a letter you receive. <button type="button" className="text-green underline underline-offset-4" onClick={() => l.setPreview(true)}>Try it as a Classmate (preview)</button></p>}
      {!classmate && l.preview && <p className="text-[13px] text-muted">Previewing as a Classmate. <button type="button" className="underline underline-offset-4" onClick={() => l.setPreview(false)}>Stop previewing</button></p>}
      {requests.length > 0 && (
        <section>
          <Kicker className="mb-1">New letters for you</Kicker>
          <p className="mb-2 text-[13px] text-muted">A first letter is a request. Nothing opens until you reply, and the writer is not told if you don’t.</p>
          <ul>{requests.map(row)}</ul>
        </section>
      )}
      <section>
        <Kicker className="mb-1">Your letters</Kicker>
        {rest.length ? <ul>{rest.map(row)}</ul> : <p className="py-3 font-serif italic text-muted">No letters yet. Write to someone from their page in The Commons.</p>}
      </section>
      <section className="border-t border-line pt-6 text-[15px] text-ink2">
        <Kicker className="mb-3">Settings</Kicker>
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" checked={!l.off} onChange={(e) => l.setOff(!e.target.checked)} className="h-5 w-5 accent-[#1B4332]" />
          Take letters from other members
        </label>
        <p className="mb-4 text-[13px] text-muted">{l.off ? "Letters are off. No one can start a new letter to you; your page says you aren’t taking letters." : "On. Members who are Classmates or above can send you a first letter."} Under-18s always have Letters off. A calm daily email of new letters will arrive once accounts and email are set up, and can be turned off.</p>
        <p className="text-[13px] text-muted">You can start {FIRST_PER_DAY} new letters a day ({l.leftToday} left today). First letters need at least {FIRST_MIN} words, replies {REPLY_MIN}.</p>
        {l.blocked.length > 0 && (
          <div className="mt-4"><div className="mb-1 font-medium text-ink">Blocked</div>
            {l.blocked.map((b) => <div key={b} className="flex items-center gap-3 py-1">{memberOf(b)?.name}<button type="button" className="text-[13px] text-green underline underline-offset-4" onClick={() => l.unblock(b)}>Unblock</button></div>)}
          </div>
        )}
      </section>
    </div>
  );
}

/** One correspondence, with the writing desk underneath. */
export function LetterThread({ memberId }: { memberId: string }) {
  const { may, l } = useMayStart();
  const m = memberOf(memberId);
  const [text, setText] = useState("");
  const [problem, setProblem] = useState("");
  const [sent, setSent] = useState("");
  const [reporting, setReporting] = useState(false);
  if (!m) return <p>That member isn’t here.</p>;
  if (!l.ready) return null;
  const t = l.threadWith(m.id);
  const first = m.name.split(" ")[0];
  const blocked = l.blocked.includes(m.id);
  const incoming = t?.status === "request" && !t.startedByMe;
  const waiting = t?.status === "request" && t.startedByMe;
  const need = t ? REPLY_MIN : FIRST_MIN;
  const n = words(text);
  const canWrite = !blocked && !waiting && t?.status !== "declined" && (t ? true : may && m.letters);
  const send = () => { const p = l.write(m.id, text); if (p) { setProblem(p); return; } setText(""); setProblem(""); setSent(t ? "Your letter is on its way." : `Your letter has been sent to ${first} as a request. Nothing more can be sent until ${first} writes back.`); };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Kicker className="mb-1">Letters</Kicker>
          <h1 className="font-serif text-[clamp(30px,4vw,44px)] font-normal leading-tight">With <Link href={`/members/${m.id}`} className="underline-offset-4 hover:underline">{m.name}</Link></h1>
          <p className="text-sm text-muted">{m.role}</p>
        </div>
        {t && !blocked && (
          <div className="flex gap-4 text-[13px]">
            <button type="button" className="text-muted underline underline-offset-4 hover:text-ink" onClick={() => setReporting((r) => !r)}>{t.reported ? "Reported" : "Report"}</button>
            <button type="button" className="text-muted underline underline-offset-4 hover:text-ink" onClick={() => { if (confirm(`Block ${m.name}? They won’t be able to write to you, and this correspondence will be removed.`)) l.block(m.id); }}>Block</button>
          </div>
        )}
      </div>
      {reporting && t && (
        <div className="border border-line bg-sheet p-4">
          <p className="mb-2 text-sm">Why are you reporting these letters? The editor will read them; {first} is not told who reported.</p>
          <div className="flex flex-wrap gap-2">{REASONS.map((r) => <button key={r} type="button" className={`min-h-10 border px-3 text-[13px] ${t.reported === r ? "border-ink bg-ink text-paper" : "border-line bg-card"}`} onClick={() => { l.report(m.id, r); setReporting(false); }}>{r}</button>)}</div>
        </div>
      )}
      {blocked && <p className="border border-line bg-sheet px-4 py-3 text-sm">You have blocked {first}. <button type="button" className="text-green underline underline-offset-4" onClick={() => l.unblock(m.id)}>Unblock</button></p>}

      {t?.letters.map((x, i) => {
        const mine = x.from === "me";
        return (
          <article key={i} className={`border border-line p-6 sm:p-8 ${mine ? "bg-card sm:ml-10" : "bg-sheet sm:mr-10"}`}>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 text-[13px] text-muted">
              <span className="font-medium text-ink">{mine ? "You" : m.name}</span><span>{dayMonth(x.date)}</span>
            </div>
            <p className="pretty whitespace-pre-line font-serif text-[18px] leading-[1.7] text-ink2">{x.text}</p>
          </article>
        );
      })}

      {incoming && <p className="text-[13px] text-muted">{first} has written to you for the first time. Reply to open the correspondence, or <button type="button" className="underline underline-offset-4" onClick={() => l.decline(m.id)}>set it aside</button> ({first} won’t be told).</p>}
      {waiting && <p className="font-serif italic text-muted">Waiting for {first} to write back. There are no read receipts; letters take the time they take.</p>}
      {!t && !m.letters && <p className="font-serif italic text-muted">{first} isn’t taking letters at the moment.</p>}
      {!t && m.letters && !may && <p className="border border-line bg-sheet px-5 py-4 text-[15px] text-ink2">Starting a letter opens when you become a Classmate. <Link href="/letters" className="text-green underline underline-offset-4">More about Letters</Link></p>}
      {sent && <p className="text-sm text-green" role="status">{sent}</p>}

      {canWrite && (
        <div className="flex flex-col gap-3 border border-line bg-sheet p-5 sm:p-6">
          <label htmlFor="letter" className="font-serif text-[22px]">{t ? `Write back to ${first}` : `Write to ${first}`}</label>
          {!t && <p className="text-[13px] text-muted">A first letter is a request: at least {FIRST_MIN} words, so it says something. Tell {first} what brought you here.</p>}
          <textarea id="letter" value={text} onChange={(e) => { setText(e.target.value); setProblem(""); setSent(""); }} placeholder={t ? "" : `Dear ${first},`}
            className="min-h-48 resize-y border border-line bg-card px-4 py-3 font-serif text-[17px] leading-relaxed" />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className={`text-[13px] tabular-nums ${n >= need ? "text-green" : "text-muted"}`}>{n} of at least {need} words</span>
            <button type="button" className={btn.primary} disabled={n < need} onClick={send}>Send letter</button>
          </div>
          {problem && <p className="text-sm text-sienna" role="alert">{problem}</p>}
        </div>
      )}
      <Link href="/letters" className="text-[13px] text-muted hover:text-ink">← All letters</Link>
    </div>
  );
}

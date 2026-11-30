"use client";
// Letters (docs/ARCHITECTURE.md §14). Until accounts exist this is kept in this browser only, with two
// sample letters so it can be tried. The rules are the real ones: Classmates and above start letters,
// a first letter is a request, minimum lengths, a daily limit on first letters, letters off, block, report.
import { useEffect, useState } from "react";
import { MEMBERS } from "./content";

export const FIRST_MIN = 50;
export const REPLY_MIN = 20;
export const FIRST_PER_DAY = 3;

export type Letter = { from: "me" | string; text: string; date: string };
export type Thread = {
  id: string; with: string;
  /** request = first letter waiting for its reply; open = both have written; declined = the other side said not now. */
  status: "request" | "open" | "declined";
  startedByMe: boolean; letters: Letter[]; reported?: string;
};
type Saved = { off: boolean; blocked: string[]; threads: Thread[]; preview: boolean };

const KEY = "bic-letters-v1";
const START: Saved = {
  off: false, blocked: [], preview: false,
  threads: [
    {
      id: "t-tomas", with: "m-tomas", status: "request", startedByMe: false,
      letters: [{ from: "m-tomas", date: "2026-11-27", text: "I read your note on hormesis beside the Calabrese paper, and it sent me back to a ledger I catalogued years ago: a Porto bakery that kept trading through two floods and a fire. What struck me was that each disaster left the business slightly better arranged, as if the damage taught it where its weak joints were. Do you think a place can be trained the way a body is? I would be glad to hear what you make of it." }],
    },
    {
      id: "t-mira", with: "m-mira", status: "open", startedByMe: true,
      letters: [
        { from: "me", date: "2026-11-20", text: "Thank you for your class on strength after sixty. I have been helping my father return to walking after a long illness, and your point about dose stayed with me: that too little is as unhelpful as too much. I wondered how you decide where the line is for someone who is frightened of falling, and whether fear itself changes what the right dose is. Any thoughts would be very welcome." },
        { from: "m-mira", date: "2026-11-23", text: "Fear changes almost everything. With frightened patients I start below what they can do, so the first weeks are a series of small successes, and I let confidence lead the dose for a while. Balance work beside a kitchen counter is a good start. I hope your father’s walks get longer." },
      ],
    },
  ],
};
const today = () => new Date().toISOString().slice(0, 10);
export const words = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);
export const memberOf = (id: string) => MEMBERS.find((m) => m.id === id);

export function useLetters() {
  const [s, setS] = useState<Saved>(START);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setS({ ...START, ...JSON.parse(raw) }); } catch { /* keep the start */ }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* memory only */ } }, [s, ready]);

  const firstToday = s.threads.filter((t) => t.startedByMe && t.letters[0]?.date === today()).length;
  return {
    ...s, ready, firstToday, leftToday: Math.max(0, FIRST_PER_DAY - firstToday),
    threadWith: (m: string) => s.threads.find((t) => t.with === m),
    setOff: (off: boolean) => setS((x) => ({ ...x, off })),
    setPreview: (preview: boolean) => setS((x) => ({ ...x, preview })),
    /** Start a letter (a request) or write in an existing thread. Returns a problem, or null when sent. */
    write: (m: string, text: string): string | null => {
      const t = s.threads.find((x) => x.with === m);
      const w = words(text);
      if (s.blocked.includes(m)) return "You have blocked this member.";
      if (!t) {
        if (w < FIRST_MIN) return `A first letter needs at least ${FIRST_MIN} words.`;
        if (firstToday >= FIRST_PER_DAY) return `You can start ${FIRST_PER_DAY} new letters a day. Try again tomorrow.`;
        setS((x) => ({ ...x, threads: [{ id: "t" + Date.now(), with: m, status: "request", startedByMe: true, letters: [{ from: "me", text: text.trim(), date: today() }] }, ...x.threads] }));
        return null;
      }
      if (t.status === "request" && t.startedByMe) return "Your first letter is waiting for a reply. Nothing more can be sent until they write back.";
      if (t.status === "declined") return "This member isn’t taking your letters at the moment.";
      if (w < REPLY_MIN) return `A reply needs at least ${REPLY_MIN} words.`;
      setS((x) => ({ ...x, threads: x.threads.map((y) => y.with === m ? { ...y, status: "open", letters: [...y.letters, { from: "me", text: text.trim(), date: today() }] } : y) }));
      return null;
    },
    decline: (m: string) => setS((x) => ({ ...x, threads: x.threads.filter((t) => t.with !== m) })),
    block: (m: string) => setS((x) => ({ ...x, blocked: [...new Set([...x.blocked, m])], threads: x.threads.filter((t) => t.with !== m) })),
    unblock: (m: string) => setS((x) => ({ ...x, blocked: x.blocked.filter((b) => b !== m) })),
    report: (m: string, reason: string) => setS((x) => ({ ...x, threads: x.threads.map((t) => t.with === m ? { ...t, reported: reason } : t) })),
  };
}

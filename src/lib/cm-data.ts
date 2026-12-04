// CM (Civic Media) data and rules, shared by server and browser pages. The browser store is in cm.tsx.
// CM (Civic Media): "Value everything, we sort everything." (owner, 4 Dec 2026; plan docs/civic-media/PLAN.md).
// Stage 1: everything works in this browser alone. Your posts, your readings, your dose dial and your reports are kept
// here (localStorage "cm-v1") until accounts arrive (supabase/cm.sql). The starter posts and the "other readers" totals
// are made-up samples and say so on screen. Shared frames and wording come from src/lib/reading.ts.
import { FRAMES, type FrameId } from "./reading";

export const CM = { name: "CM", full: "Civic Media", short: "Value everything.", long: "Value everything, we sort everything." };

/** One colour per shelf, lightest frame to hardest. */
export const SHELF: Record<FrameId, { colour: string; tint: string }> = {
  play: { colour: "#B45309", tint: "#FBF0E1" }, story: { colour: "#7C3A63", tint: "#F4E9F0" },
  satire: { colour: "#0E7490", tint: "#E0F0F5" }, opinion: { colour: "#3F5E8C", tint: "#E7ECF4" },
  persuasion: { colour: "#6D28D9", tint: "#EFE9FB" }, advert: { colour: "#B91C1C", tint: "#F9E6E6" },
  instruction: { colour: "#4D7C0F", tint: "#EDF3E1" }, fact: { colour: "#1B4332", tint: "#E4EEE7" },
};

export type Audience = "all" | "13+" | "18+";
export const AUDIENCES: { id: Audience; name: string; line: string }[] = [
  { id: "all", name: "All ages", line: "Fine for anyone." },
  { id: "13+", name: "13+", line: "Not for young children." },
  { id: "18+", name: "18+", line: "Adults only. (Not offered at launch: plan §9.)" },
];

export type Tally = Partial<Record<FrameId, number>>;
export type Post = {
  id: string; by: string; frame: FrameId; audience: Audience; paidBy?: string; title: string; body: string; link?: string;
  at: string; mine?: boolean; relabels?: { from: FrameId; to: FrameId; at: string }[];
  /** Sample only: how made-up "other readers" took it. Real totals arrive with accounts. */
  sample?: { takenAs: Tally; everyoneYes: number; correction: number; better: number; worse: number };
};
export type Me = "better" | "same" | "worse";
export type Dose = "once" | "sometimes" | "often";
export type Reading = { takenAs: FrameId; me?: Me; everyone?: "yes" | "correction"; correction?: string; dose?: Dose; at: string };
export type ReportReason = "illegal" | "unsafe" | "counterfeit";

/* ---------- Starter posts (made up; every name is invented) ---------- */

const d = (daysAgo: number) => new Date(Date.UTC(2026, 11, 4 - daysAgo, 9 + daysAgo)).toISOString();
export const SAMPLES: Post[] = [
  { id: "s-cat", by: "pebble_and_moss", frame: "play", audience: "all", at: d(0), title: "My cat has filed a formal complaint about Mondays",
    body: "Item one: the alarm. Item two: the human left. Item three: the human came back, but without ham. The committee will reconvene at 6am.",
    sample: { takenAs: { play: 41, satire: 3 }, everyoneYes: 30, correction: 1, better: 12, worse: 0 } },
  { id: "s-rap", by: "lowtide.verses", frame: "play", audience: "13+", at: d(1), title: "Sixteen bars about my landlord (performance)",
    body: "Written for a battle night. Every threat in it is a punchline, not a plan. If my landlord is reading: the boiler, please.",
    sample: { takenAs: { play: 22, opinion: 9, persuasion: 2 }, everyoneYes: 14, correction: 8, better: 4, worse: 3 } },
  { id: "s-junk", by: "tom.after.midnight", frame: "play", audience: "all", at: d(2), title: "Ranking every biscuit I could find, badly",
    body: "Custard cream: 9. Bourbon: 9. Ginger nut: dangerous, 7. The broken one at the bottom of the tin: 10, it’s earned it. No method was used.",
    sample: { takenAs: { play: 55, opinion: 4 }, everyoneYes: 40, correction: 0, better: 9, worse: 1 } },
  { id: "s-lighthouse", by: "ines.writes", frame: "story", audience: "all", at: d(1), title: "The last keeper of the north light",
    body: "When the lamp went automatic, Agnes kept winding the clock anyway. Nobody needed it wound. She said the tower liked to hear someone on the stairs.",
    sample: { takenAs: { story: 37, fact: 5 }, everyoneYes: 28, correction: 2, better: 15, worse: 0 } },
  { id: "s-ministry", by: "the.slow.gazette", frame: "satire", audience: "all", at: d(0), title: "Government announces Ministry for Announcing Ministries",
    body: "The new department will be responsible for announcing new departments, a role previously carried out, ministers said, ‘by accident’.",
    sample: { takenAs: { satire: 48, fact: 7, opinion: 3 }, everyoneYes: 31, correction: 4, better: 6, worse: 1 } },
  { id: "s-bus", by: "marta_k", frame: "opinion", audience: "all", at: d(2), title: "Night buses are the most underrated public service",
    body: "I think they keep a town honest. Nurses, cleaners, bakers, students: the people who keep things running at 3am ride them. Cut them and you find out who you forgot.",
    sample: { takenAs: { opinion: 33, persuasion: 9, fact: 4 }, everyoneYes: 25, correction: 6, better: 8, worse: 1 } },
  { id: "s-library", by: "friends.of.eastgate.library", frame: "persuasion", audience: "all", at: d(3), title: "Keep Eastgate Library open: three reasons",
    body: "One: 600 people a week use it. Two: it’s the only free warm room on the estate. Three: the council’s own report says closing it saves less than its heating bill. Check the report yourself before you decide.",
    sample: { takenAs: { persuasion: 29, fact: 14, opinion: 3 }, everyoneYes: 30, correction: 5, better: 6, worse: 0 } },
  { id: "s-glow", by: "glowkind.skin", frame: "advert", audience: "all", paidBy: "Glowkind Ltd", at: d(0), title: "The serum that changed my mornings",
    body: "Clinically inspired. 100% natural. Use code MORNING for 20% off this week only.",
    sample: { takenAs: { advert: 52, fact: 6, opinion: 2 }, everyoneYes: 9, correction: 30, better: 2, worse: 5 } },
  { id: "s-story-ad", by: "a.quiet.cottage", frame: "story", audience: "all", at: d(4), title: "How one candle saved my winter",
    body: "I was low all January until I lit a Hearthwick candle. Now every evening feels like home. Hearthwick ships free this month: link in bio.",
    sample: { takenAs: { advert: 61, story: 8, persuasion: 4 }, everyoneYes: 6, correction: 22, better: 1, worse: 4 } },
  { id: "s-isolate", by: "sparky_dave", frame: "instruction", audience: "all", at: d(1), title: "Before you change a light fitting: isolate, lock, prove",
    body: "Switch off the circuit at the board, lock it off so nobody switches it back on, then prove it’s dead with an approved tester that you’ve checked on a known live source first. If you can’t do all three, call an electrician.",
    sample: { takenAs: { instruction: 46, fact: 3 }, everyoneYes: 44, correction: 1, better: 20, worse: 0 } },
  { id: "s-bread", by: "rye.and.patience", frame: "instruction", audience: "all", at: d(5), title: "Bread for people who are scared of bread",
    body: "500 g strong flour, 7 g yeast, 10 g salt, 350 ml warm water. Mix, leave covered an hour, fold, shape, leave 45 minutes, bake at 220 °C for 35. You can’t really get it wrong.",
    sample: { takenAs: { instruction: 39, play: 2 }, everyoneYes: 35, correction: 0, better: 14, worse: 0 } },
  { id: "s-tides", by: "coastwatch.notes", frame: "fact", audience: "all", at: d(2), title: "Why there are two high tides a day, not one",
    body: "The Moon pulls the near side of the Earth’s water towards it, and the far side is pulled less than the Earth itself, so it bulges away. Two bulges, and the Earth turns under both every day.",
    sample: { takenAs: { fact: 50, instruction: 2 }, everyoneYes: 41, correction: 1, better: 10, worse: 0 } },
  { id: "s-study", by: "wellness.facts.daily", frame: "fact", audience: "all", at: d(3), title: "Studies prove cold showers double your willpower",
    body: "Science has shown that cold water rewires your brain for discipline. Start tomorrow.",
    sample: { takenAs: { persuasion: 26, fact: 18, advert: 6, opinion: 5 }, everyoneYes: 7, correction: 27, better: 3, worse: 4 } },
];

/* ---------- Helpers ---------- */

export const shelfName = (f: FrameId) => FRAMES.find((x) => x.id === f)!.name;
export const total = (t: Tally) => Object.values(t).reduce((a, b) => a + (b ?? 0), 0);

/** How readers took a post: the sample readers plus you. */
export function tallyFor(p: Post, mine?: Reading) {
  const t: Tally = { ...(p.sample?.takenAs ?? {}) };
  if (mine) t[mine.takenAs] = (t[mine.takenAs] ?? 0) + 1;
  const n = total(t), match = t[p.frame] ?? 0;
  return { tally: t, n, match, pct: n ? Math.round((match / n) * 100) : null };
}

/** A creator's label record: of all readings across their posts, the share that matched the label. */
export function recordFor(by: string, posts: Post[], readings: Record<string, Reading>) {
  let n = 0, m = 0;
  for (const p of posts.filter((x) => x.by === by)) { const t = tallyFor(p, readings[p.id]); n += t.n; m += t.match; }
  return { readings: n, pct: n ? Math.round((m / n) * 100) : null };
}

/** The counterfeit nudge: words that read like another frame than the one chosen. A nudge, never a block. */
const CUES: { frame: FrameId; words: RegExp; why: string }[] = [
  { frame: "advert", words: /\b(buy|order now|shop now|use code|discount|% off|\d+% off|link in bio|free shipping|ships free|sponsored|ad\b|limited time|only £?\d)/i, why: "it sells something" },
  { frame: "fact", words: /\b(studies (show|prove)|research (shows|proves)|science (has )?(shown|proves?)|scientists (say|found)|proven|clinically|statistics show)\b/i, why: "it claims evidence" },
  { frame: "instruction", words: /\b(step \d|you must|you should|always do|never do|how to|do this)\b/i, why: "it tells people what to do" },
  { frame: "persuasion", words: /\b(vote|sign the petition|join us|we must|demand|stand up|boycott)\b/i, why: "it asks people to act or agree" },
];
export function counterfeitCheck(frame: FrameId, text: string) {
  return CUES.filter((c) => c.frame !== frame && c.words.test(text)).map((c) => ({ frame: c.frame, why: c.why, word: text.match(c.words)?.[0] ?? "" }));
}


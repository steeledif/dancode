// The Frame Lab and the Sorting Room (docs/frame-lab/PLAN.md), stage L1: a browser-only preview with made-up clips.
// Nothing here is saved. The "gold" answers and reasons are the owner's draft standard, NOT checked; the spreads of
// "how others sorted it" are sample figures until real sorts exist.
import type { FrameId } from "./reading";

export type Want = "laugh" | "feel" | "think" | "buy" | "do" | "believe";
export type Clip = {
  id: string; topic: string; emoji: string; title: string; body: string; by: string; paidBy?: string;
  /** "post" = a written post (all of today's samples); "video" = a YouTube clip shown through YouTube's own player. */
  kind?: "post" | "video"; youtube?: string; start?: number; end?: number; transcript?: string;
  /** The video has been taken down where it was hosted (shows "This clip isn't available any more"). */ gone?: boolean;
  gold: FrameId; why: string; borderline?: boolean;
  /** For a borderline clip's ruling: the test in one line ("If …, it's Advert. If not, it's Story."). */ test?: string;
  /** Sample spread for the reveal (percent, adds to 100) and how many people sorted it (sample). */
  spread: Partial<Record<FrameId, number>>; sorts: number;
};

const SORTS = [31, 26, 40, 22, 35, 44, 74, 29, 33, 41, 19, 27, 7, 38, 24, 30];

export const CLIPS: Clip[] = [
  { id: "c01", topic: "Pets", emoji: "🐈", title: "My cat has filed a formal complaint about Mondays", by: "Priya", gold: "play",
    body: "Dear Management. It has come to my attention that Monday arrives every single week. I demand breakfast at 5 a.m. as compensation. Yours, Biscuit.",
    why: "Made for a laugh in the moment. Nothing in it asks you to believe or do anything.", spread: { play: 88, satire: 7, story: 5 }, sorts: SORTS[0] },
  { id: "c02", topic: "Travel", emoji: "🚋", title: "We missed the last tram in Lisbon and found the best night of the trip", by: "Tom", gold: "story",
    body: "We stood at the stop at midnight, cross with each other. A woman selling roasted chestnuts walked us up the hill, and her cousin's tiny bar was still open…",
    why: "A told experience. It helps you understand people and moments, not plan your trip.", spread: { story: 83, play: 9, opinion: 8 }, sorts: SORTS[1] },
  { id: "c03", gold: "satire", topic: "News", emoji: "🏛️", title: "Government announces Ministry for Announcing Ministries", by: "The Daily Slant",
    body: "The new ministry will employ 400 staff to announce future ministries, starting with a Ministry for Reviewing This Announcement.",
    why: "Exaggeration aimed at a target: government that announces more than it does. Not a report.", spread: { satire: 79, play: 14, fact: 7 }, sorts: SORTS[2] },
  { id: "c04", gold: "opinion", topic: "Sport", emoji: "⚽", title: "Hot take: the manager isn't the problem, the midfield is", by: "Jordan",
    body: "Look at the last five games. We lose the ball in the middle every time. Sack the manager and you'll have the same problem by Christmas.",
    why: "One person's view, offered for you to weigh. It doesn't ask you to do anything.", spread: { opinion: 81, persuasion: 15, fact: 4 }, sorts: SORTS[3] },
  { id: "c05", gold: "persuasion", topic: "News", emoji: "📚", title: "Keep Eastgate Library open: three reasons", by: "Friends of Eastgate",
    body: "One: 300 children use it every week. Two: it's the only free Wi-Fi in the ward. Three: closing it saves less than one council advert campaign. Write to your councillor by Friday.",
    why: "Built to move you to a decision and an action (write by Friday), with reasons for you to check.", spread: { persuasion: 74, opinion: 18, instruction: 8 }, sorts: SORTS[4] },
  { id: "c06", gold: "advert", topic: "Style", emoji: "🧴", title: "The serum that changed my mornings", by: "Glowkind Ltd", paidBy: "Glowkind Ltd",
    body: "Three drops and my skin finally woke up before I did. Use code GLOW20 for 20% off your first bottle.",
    why: "Paid persuasion, aimed at your money. A discount code is a strong sign.", spread: { advert: 92, persuasion: 6, story: 2 }, sorts: SORTS[5] },
  { id: "c07", test: "If it ends in a product, a link or an offer, it's Advert, however personal the telling. If not, it's Story.", topic: "Life", emoji: "🕯️", title: "How one candle saved my winter", by: "Mara", borderline: true, gold: "advert",
    body: "Last January was dark. Then I lit my first Hearthlight candle and everything slowed down. Link in my bio, they're doing 3 for 2 this week.",
    why: "Told like a story, but it ends in a product, a link and an offer. Its aim is your money: an advert dressed as a story.", spread: { advert: 64, story: 28, persuasion: 8 }, sorts: SORTS[6] },
  { id: "c08", topic: "DIY", emoji: "🔩", title: "Put up a shelf that actually stays up", by: "Ade", gold: "instruction",
    body: "Find the stud with a detector. Mark two holes 400 mm apart. Drill with a 6 mm bit, plug, and use 50 mm screws. Check level before the second screw.",
    why: "Steps to follow. Ask whether the person giving them is competent and named.", spread: { instruction: 94, fact: 6 }, sorts: SORTS[7] },
  { id: "c09", gold: "fact", topic: "Nature", emoji: "🌊", title: "Why there are two high tides a day, not one", by: "Coast Lab",
    body: "The Moon pulls the ocean towards it, making one bulge. On the far side, the Earth is pulled away from the water, making a second bulge. We turn through both each day.",
    why: "A report of how things are, meant for your picture of the world. Check it, then build on it.", spread: { fact: 90, instruction: 6, story: 4 }, sorts: SORTS[8] },
  { id: "c10", test: "If it claims a finding but names no study and pushes you to act, it's Persuasion. If it names its source and leaves the decision to you, it's Fact.", topic: "Health", emoji: "🚿", title: "Studies prove cold showers double your willpower", by: "PeakMind", borderline: true, gold: "persuasion",
    body: "Science is clear: two minutes of cold water a day doubles your willpower. Start tomorrow. Your future self will thank you.",
    why: "Dressed as fact (\"studies prove\"), but no study is named and it pushes you to act. Persuasion wearing a fact's clothes.", spread: { persuasion: 45, fact: 38, instruction: 17 }, sorts: SORTS[9] },
  { id: "c11", topic: "Music", emoji: "🎻", title: "Every pub song, played at funeral speed", by: "Slow Strings", gold: "play",
    body: "Sweet Caroline at 40 beats a minute, on a single cello. You will cry. You will also laugh.",
    why: "A performance for the moment.", spread: { play: 86, story: 10, satire: 4 }, sorts: SORTS[10] },
  { id: "c12", topic: "News", emoji: "🗳️", title: "Why we think 16-year-olds should vote", by: "Votes at 16", gold: "persuasion",
    body: "At 16 you can work, pay tax and join the army. You should have a say in who spends that tax. Sign our petition.",
    why: "Reasons aimed at your decision, ending in an action.", spread: { persuasion: 77, opinion: 20, fact: 3 }, sorts: SORTS[11] },
  { id: "c13", test: "If it reports what someone decided, with a named source, it's Fact, even when it tells you what to do. If it's steps to follow, it's Instruction.", topic: "News", emoji: "📰", title: "Council confirms bin collections move to Thursdays", by: "Eastgate Gazette", borderline: true, gold: "fact",
    body: "From 6 January, bins in the east ward will be collected on Thursdays, the council said. Garden waste stays on Mondays.",
    why: "A plain report with a named source. It tells you what to do only because the facts do.", spread: { fact: 71, instruction: 27, opinion: 2 }, sorts: SORTS[12] },
  { id: "c14", test: "If the joke has a target it wants you to judge, it's Satire. If it's only for the laugh, it's Play.", topic: "Comedy", emoji: "🎤", title: "Breaking: man finally reads terms and conditions", by: "Satire Hour", borderline: true, gold: "satire",
    body: "Experts are stunned after a Bristol man read all 41 pages of an app's terms. \"I agreed to give them my first-born,\" he said. \"Seemed fair.\"",
    why: "Uses the shape of a news story to mock how nobody reads terms. Its target is the habit, so Satire, not Play.", spread: { satire: 58, play: 37, fact: 5 }, sorts: SORTS[13] },
  { id: "c15", topic: "Food", emoji: "🍞", title: "Bread for people who are scared of bread", by: "Lou", gold: "instruction",
    body: "500 g flour, 7 g yeast, 10 g salt, 350 ml warm water. Mix, cover, leave 2 hours. Fold, shape, bake at 230 °C for 30 minutes.",
    why: "A recipe: steps to follow.", spread: { instruction: 93, story: 5, fact: 2 }, sorts: SORTS[14] },
  { id: "c16", test: "If it asks you to sign, vote, buy or act, it's Persuasion. If it only offers a view to weigh, it's Opinion.", topic: "Life", emoji: "🚌", title: "Night buses are the most underrated public service", by: "Kemi", borderline: true, gold: "opinion",
    body: "Nobody thanks the N29. It carries nurses, cleaners and the last of the party home, all for the price of a coffee. I think it deserves a medal.",
    why: "One person's view. It isn't asking you to sign or buy anything, so Opinion, not Persuasion.", spread: { opinion: 66, persuasion: 22, story: 12 }, sorts: SORTS[15] },
  { id: "c17", kind: "video", gone: true, topic: "Comedy", emoji: "🎬", title: "Pub quiz blooper", by: "A video clip", gold: "play",
    body: "", why: "", spread: {}, sorts: 0 },
];

/** Clips with a standard answer (the gold set in this preview): every clip that can still be shown. */
export const GOLD = CLIPS.filter((c) => !c.gone);

export const WANTS: { id: Want; words: string }[] = [
  { id: "laugh", words: "laugh" }, { id: "feel", words: "feel something" }, { id: "think", words: "think" },
  { id: "buy", words: "buy something" }, { id: "do", words: "do something" }, { id: "believe", words: "believe something" },
];

/** Seeded shuffle so a round is the same on the server and in the browser. */
export function shuffled<T>(list: T[], seed: number): T[] {
  const a = [...list]; let s = seed >>> 0 || 1;
  for (let i = a.length - 1; i > 0; i--) { s = (s * 1664525 + 1013904223) >>> 0; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Pairs for "Same kind or different?": each clip once with a different clip. */
export function pairsFrom(seed: number, n = 8): [Clip, Clip][] {
  const a = shuffled(CLIPS, seed), out: [Clip, Clip][] = [];
  for (let i = 0; i + 1 < a.length && out.length < n; i += 2) out.push([a[i], a[i + 1]]);
  return out;
}

/** The Sorting Room's pass mark (owner's suggestion, decision 4 in the plan: still open). */
export const PASS_PCT = 80;
/** Marks a set of answers against the gold set. */
export function markGold(answers: Record<string, FrameId>, clips: Clip[]) {
  const right = clips.filter((c) => answers[c.id] === c.gold).length;
  const pct = clips.length ? Math.round((right / clips.length) * 100) : 0;
  return { right, total: clips.length, pct, passed: pct >= PASS_PCT };
}

/** Reveal figures show only once a clip has this many sorts (owner, 4 Dec 2026: same as CM's readers' rating). */
export const MIN_SORTS = 10;
/** The Frame Lab closes when frames version 1 is locked. */
export const LAB_OPEN = true;
/** Days before a Sorting Room retake (owner to decide; shown as a placeholder). */
export const RETAKE_WAIT = "[N] days";
/** Reading levels in Interpretation School (Careful reader is the step before the Sorting Room). */
export const LEVELS = ["Starting out", "Finding your feet", "Steady reader", "Careful reader"] as const;

/** The frame buttons in a fresh order for every clip, so no frame is picked more for being first. */
export function frameOrder<T>(list: T[], clipId: string): T[] {
  let h = 0; for (const ch of clipId) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return shuffled(list, h + 11);
}
/** The frame most people chose, and the next most chosen. */
export function topTwo(c: Clip): [FrameId | undefined, FrameId | undefined] {
  const r = (Object.entries(c.spread) as [FrameId, number][]).sort((a, b) => b[1] - a[1]);
  return [r[0]?.[0], r[1]?.[0]];
}

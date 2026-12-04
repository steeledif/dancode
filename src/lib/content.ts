// Sample content for the first build. Text comes from the second Claude Design version (sample-source.json),
// reshaped to the architecture in docs/ARCHITECTURE.md. Everything here is sample content, not real editorials.
import src from "./sample-source.json";

/* ---------- Pillars, tags, evidence ---------- */

export type PillarId = "body" | "medicine" | "psychology" | "philosophy" | "history" | "frontier";
export type Glyph = "circle" | "square" | "triangle" | "diamond" | "half" | "ring";

export type Pillar = {
  id: PillarId; n: string; name: string; short: string; colour: string; tint: string; glyph: Glyph;
  line: string; intro: string; epi: string; epiBy: string; questions: string[]; tags: string[];
};

const OLD: Record<PillarId, string> = { body: "biology", medicine: "medicine", psychology: "psychology", philosophy: "philosophy", history: "history", frontier: "frontier" };
type SrcPillar = { id: string; c: string; tint: string; g: Glyph; line: string; intro: string; epi: string; epiBy: string; q: string[] };
const srcPillar = (id: PillarId) => (src.PILLARS as SrcPillar[]).find((p) => p.id === OLD[id])!;

const PILLAR_BASE: { id: PillarId; n: string; name: string; short: string; tags: string[]; line?: string; intro?: string; colour?: string; tint?: string }[] = [
  { id: "body", n: "I", name: "The Body", short: "Body", tags: ["Bodily Mechanisms", "Bodily Mechanics"], colour: "#3F7330", tint: "#EAF0E4",
    line: "How the body works, and how we keep it.",
    intro: "Two strands. Bodily Mechanisms: how cells repair, how bodies adapt, and why evolution makes sense of both. Bodily Mechanics: movement, strength and the daily maintenance of a body across a lifetime." },
  { id: "medicine", n: "II", name: "Medicine & Clinical Upkeep", short: "Medicine", tags: [] },
  { id: "psychology", n: "III", name: "Psychology & Behavioural Science", short: "Psychology", tags: [] },
  { id: "philosophy", n: "IV", name: "Philosophy & Applied Ethics", short: "Philosophy", tags: [], colour: "#6E3157", tint: "#F2E8EE" },
  { id: "history", n: "V", name: "History & Civilisation", short: "History", tags: ["The Record", "The Path to Civilisation"],
    line: "Where we have been, and the path towards civilisation." },
  { id: "frontier", n: "VI", name: "The Frontier", short: "Frontier", tags: [] },
];

export const PILLARS: Pillar[] = PILLAR_BASE.map((b) => {
  const s = srcPillar(b.id);
  return {
    id: b.id, n: b.n, name: b.name, short: b.short, tags: b.tags,
    colour: b.colour ?? s.c, tint: b.tint ?? s.tint, glyph: s.g,
    line: b.line ?? s.line, intro: b.intro ?? s.intro, epi: s.epi, epiBy: s.epiBy, questions: s.q,
  };
});
export const pillarOf = (id: PillarId) => PILLARS.find((p) => p.id === id)!;
export const pillarOrder = (id: PillarId) => PILLARS.findIndex((p) => p.id === id);

export type Evidence = 1 | 2 | 3 | 4 | 5;
export const EVIDENCE: Record<Evidence, { k: string; m: string; d: string }> = src.EP as never;

const KIND: Record<PillarId, string> = {
  body: "Verified Science", medicine: "Clinical Practice", psychology: "Verified Science",
  philosophy: "Interpretive", history: "Historical Record", frontier: "New Discovery",
};

/* ---------- Editorials (topics) and works ---------- */

export type Passage = { at: number; text: string };
export type Frontier = { what: string; how: string; why: string; status: string; src: string; prov: string; filed: string };

export type Work = {
  id: string; topicId: string; pillar: PillarId; tag?: string;
  title: string; by: string; year: string; kindLabel: string; form: string; length: string;
  ev: Evidence; mechanism: string; body: string[]; prompt: string;
  pairing?: { id: string; kind: "Root" | "Counterpoint"; note: string };
  video?: { mins: number; doorway: [number, number] }; transcript?: Passage[];
  frontier?: Frontier; provenance: string;
};

type SrcWork = { t: string; a: string; y: string; kind: string; ep: Evidence; len: string; dur?: number; mech: string; body: string[]; pair: { id: string; kind: "Root" | "Counterpoint"; note: string }; prompt: string };
type SrcDisc = { t: string; ep: Evidence; filed: string; what: string; how: string; why: string; status: string; src: string; prov: string; root: { id: string; kind: "Root" | "Counterpoint"; note: string }; prompt: string };
const W = src.WORKS as unknown as Record<string, SrcWork>;
const D = src.DISC as unknown as Record<string, SrcDisc>;

const PROV = "Sample entry from the design. Chosen by the editor; evidence level set from the source's own claims.";

const KEY_PASSAGES: Record<string, [number, string][]> = {
  "w-sapolsky": [
    [130, "The zebra: a sprint, a survival, and then the stress response switches off."],
    [1120, "Humans can switch the same response on with a thought, and leave it running for years."],
    [2410, "What long-running stress hormones do to memory, immunity and the heart."],
    [3900, "Predictability, control and support: the conditions that blunt the response."],
  ],
};

function work(id: string, topicId: string, pillar: PillarId, tag?: string): Work {
  if (pillar === "frontier") {
    const d = D[id];
    return {
      id, topicId, pillar, title: d.t, by: d.src.split(";")[0], year: d.filed.replace("Filed ", ""),
      kindLabel: KIND.frontier, form: "Frontier discovery", length: "8 min read", ev: d.ep,
      mechanism: d.how, body: [], prompt: d.prompt, pairing: d.root,
      frontier: { what: d.what, how: d.how, why: d.why, status: d.status, src: d.src, prov: d.prov, filed: d.filed },
      provenance: d.prov,
    };
  }
  const w = W[id];
  const out: Work = {
    id, topicId, pillar, tag, title: w.t, by: w.a, year: w.y, kindLabel: KIND[pillar], form: w.kind, length: w.len,
    ev: w.ep, mechanism: w.mech, body: w.body, prompt: w.prompt, pairing: w.pair, provenance: PROV,
  };
  if (w.dur) {
    out.video = { mins: Math.round(w.dur / 60), doorway: [0, 180] };
    // Key passages in our own words (never invented quotes in a real person's name).
    out.transcript = (KEY_PASSAGES[id] ?? []).map(([at, text]) => ({ at, text }));
  }
  return out;
}

export type Chapter = { n: number; title: string; weeks: string; desc: string; works: string[] };
export type Editorial = {
  id: string; issue: number; title: string; question: string; subtitle: string; intro: string;
  start: string; weeks: number; status: "running" | "archived" | "planned"; curator: string;
  chapters: Chapter[]; works: string[];
};

export const EDITORIALS: Editorial[] = [
  {
    id: "endurance", issue: 3, title: "The Architecture of Endurance", question: "What lets a thing endure?",
    subtitle: "How cells, minds and cities survive what should break them.",
    intro: "A cell exposed to mild heat emerges stronger. A Stoic eats plain bread for three days and stops fearing poverty. A city survives a plague, though not unchanged. This issue follows one question across six pillars, and asks you to write your own answer.",
    start: "2026-11-02", weeks: 8, status: "running", curator: "The editor",
    chapters: [
      { n: 1, title: "The dose that strengthens", weeks: "Weeks 1–2", desc: "Begin at the cell. Endurance is not the absence of damage but a response to it: repair that overshoots.", works: ["w-hormesis", "w-selye"] },
      { n: 2, title: "A mind under load", weeks: "Weeks 3–4", desc: "From hormones to behaviour. Predictability, control and support each change what stress does to us.", works: ["w-sapolsky"] },
      { n: 3, title: "Rehearsing misfortune", weeks: "Weeks 5–6", desc: "The Stoics trained for hardship on purpose, and a city learned what fails first under fear.", works: ["w-seneca", "w-thucydides"] },
      { n: 4, title: "What endures next", weeks: "Weeks 7–8", desc: "Sleep as maintenance: how the reserve is refilled.", works: ["f-glymph"] },
    ],
    works: ["w-hormesis", "w-selye", "w-sapolsky", "w-seneca", "w-thucydides", "f-glymph"],
  },
  {
    id: "contagion", issue: 2, title: "Contagion & Civilisation", question: "How do we live with disease?",
    subtitle: "How disease wrote history, and how history learned to read disease.",
    intro: "From an eyewitness with a fever to a map of a water pump, and on to genomes recovered from teeth.",
    start: "2026-09-07", weeks: 8, status: "archived", curator: "The editor",
    chapters: [], works: ["w-mcneill", "w-snow", "w-frankl", "f-plague"],
  },
  {
    id: "habit", issue: 1, title: "The Grammar of Habit", question: "How do we become what we do?",
    subtitle: "From Aristotle’s builder to the nuclei of a muscle fibre.",
    intro: "Character as craft, selection as a builder, willpower retested, and memory kept in muscle.",
    start: "2026-07-13", weeks: 8, status: "archived", curator: "The editor",
    chapters: [], works: ["w-aristotle", "w-darwin", "w-marshmallow", "f-myo"],
  },
];

export const NEXT_EDITORIAL = {
  issue: 4, title: "Sleep & Restoration", start: "2026-12-28", weeks: 8,
  line: "Rest as an active, intelligent process, not the absence of effort.",
};

const WORK_LIST: Work[] = [
  work("w-hormesis", "endurance", "body", "Bodily Mechanisms"),
  work("w-selye", "endurance", "medicine"),
  work("w-sapolsky", "endurance", "psychology"),
  work("w-seneca", "endurance", "philosophy"),
  work("w-thucydides", "endurance", "history", "The Record"),
  work("f-glymph", "endurance", "frontier"),
  work("w-snow", "contagion", "medicine"),
  work("w-frankl", "contagion", "psychology"),
  work("w-mcneill", "contagion", "history", "The Path to Civilisation"),
  work("f-plague", "contagion", "frontier"),
  work("w-darwin", "habit", "body", "Bodily Mechanisms"),
  work("w-marshmallow", "habit", "psychology"),
  work("w-aristotle", "habit", "philosophy"),
  work("f-myo", "habit", "frontier"),
];
export const WORKS: Record<string, Work> = Object.fromEntries(WORK_LIST.map((w) => [w.id, w]));
export const editorialOf = (id: string) => EDITORIALS.find((e) => e.id === id)!;
/** A topic's works in pillar order (I → VI). */
export const worksOfEditorial = (e: Editorial) =>
  e.works.map((id) => WORKS[id]).sort((a, b) => pillarOrder(a.pillar) - pillarOrder(b.pillar));
export const RUNNING = EDITORIALS.find((e) => e.status === "running")!;

/* ---------- Dates ---------- */

export const TODAY = new Date("2026-11-28T12:00:00Z");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LONG_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const dayMonth = (iso: string, long = false) => {
  const d = new Date(iso + "T12:00:00Z");
  return `${d.getUTCDate()} ${(long ? LONG_MONTHS : MONTHS)[d.getUTCMonth()]}`;
};
export const fullDate = (iso: string) => `${dayMonth(iso, true)} ${new Date(iso + "T12:00:00Z").getUTCFullYear()}`;
export const endOf = (e: { start: string; weeks: number }) => {
  const d = new Date(e.start + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + e.weeks * 7 - 1);
  return d.toISOString().slice(0, 10);
};
export const currentWeek = (e: Editorial) =>
  Math.min(e.weeks, Math.max(1, Math.floor((TODAY.getTime() - new Date(e.start + "T12:00:00Z").getTime()) / (7 * 864e5)) + 1));
export const currentChapter = (e: Editorial) => {
  const per = e.weeks / Math.max(1, e.chapters.length);
  return e.chapters[Math.min(e.chapters.length - 1, Math.floor((currentWeek(e) - 1) / per))];
};

/* ---------- The Classroom ---------- */

export type ClassTopic = { id: string; title: string; subtitle: string; date: string; owner: string; seriesId?: string };
export type Series = { id: string; title: string; fellow: string; topics: string[]; pillars: PillarId[] };
export type ClassItem = {
  id: string; topicId: string; seriesId?: string; pillar: PillarId; tag?: string;
  title: string; by: string; role: string; mins: number; ev: Evidence;
  mechanism: string; body: string[]; prompt: string; date: string; comingSoon?: boolean;
  credit?: { channel: string; platform: string }; transcript: Passage[]; transcriptKind: "full" | "key";
  /** A Doorway made of up to four pieces that play back to back (start, end in seconds). */ pieces?: [number, number][];
  /** Its thumbnail, made on the Bench. */ thumb?: import("./thumbs").Thumb;
  /** How the Doorway pieces join (one per join). */ joins?: ("dip" | "black" | "title" | "cut" | "cross")[];
  doorway?: [number, number];
};

export const SERIES: Series[] = [
  { id: "s-strength", title: "Strength Across a Lifetime", fellow: "m-mira", topics: ["ct-strength"], pillars: ["body", "medicine"] },
  { id: "s-walls", title: "Building to Last", fellow: "m-hana", topics: ["ct-walls"], pillars: ["history", "philosophy"] },
];

export const CLASS_TOPICS: ClassTopic[] = [
  { id: "ct-strength", title: "Strength across a lifetime", subtitle: "Why muscle is the organ of ageing well, and how to keep it safely.", date: "2026-10-12", owner: "A series by Mira Okonkwo-Hale", seriesId: "s-strength" },
  { id: "ct-walls", title: "Building to last", subtitle: "What dry-stone walls and old cities teach about endurance.", date: "2026-11-09", owner: "A series by Hana Mori", seriesId: "s-walls" },
  { id: "ct-limits", title: "What limits us?", subtitle: "Fatigue, effort and the brain: lectures curated from elsewhere.", date: "2026-10-20", owner: "Imported lectures, chosen by the editor" },
];

const noakes = W["w-noakes"];

export const CLASSES: ClassItem[] = [
  {
    id: "c-muscle", topicId: "ct-strength", seriesId: "s-strength", pillar: "body", tag: "Bodily Mechanics",
    title: "Why muscle is the organ of ageing well", by: "Mira Okonkwo-Hale", role: "Physiotherapist", mins: 34, ev: 2,
    mechanism: "Muscle keeps blood sugar steady, protects joints and keeps us upright. After about forty, strength fades unless it is asked for, but resistance training rebuilds it at any age.",
    body: ["Most of my patients think of muscle as something for athletes. I think of it as the organ that decides how independent you are at eighty.", "The good news is that muscle answers when it is asked. Two or three short strength sessions a week, done with care, change what a body can do within months."],
    prompt: "What is one everyday movement you want to still do easily at eighty? What would practising it look like this week?",
    date: "2026-10-12", transcript: [{ at: 40, text: "Most of my patients think of muscle as something for athletes. I think of it as the organ that decides how independent you are at eighty." }, { at: 610, text: "Muscle answers when it is asked. Two or three short strength sessions a week, done with care, change what a body can do within months." }], transcriptKind: "full",
  },
  {
    id: "c-tendons", topicId: "ct-strength", seriesId: "s-strength", pillar: "medicine",
    title: "Loading tendons safely", by: "Mira Okonkwo-Hale", role: "Physiotherapist", mins: 28, ev: 2,
    mechanism: "Tendons adapt more slowly than muscle. Gradual, steady loading lets them strengthen; sudden jumps in load are when they complain.",
    body: ["The most common injury I see after someone starts training is not a muscle tear. It is a tendon that was asked for too much, too soon.", "Adapt this to your body; check with a professional if you have a condition."],
    prompt: "Where have you rushed a change in your own training or work? What would a gentler ramp have looked like?",
    date: "2026-10-26", transcript: [{ at: 25, text: "The most common injury I see after someone starts training is not a muscle tear. It is a tendon that was asked for too much, too soon." }], transcriptKind: "full",
  },
  {
    id: "c-balance", topicId: "ct-strength", seriesId: "s-strength", pillar: "body", tag: "Bodily Mechanics",
    title: "Balance as a trainable skill", by: "Mira Okonkwo-Hale", role: "Physiotherapist", mins: 31, ev: 2,
    mechanism: "", body: [], prompt: "", date: "2026-12-07", comingSoon: true, transcript: [], transcriptKind: "full",
  },
  {
    id: "c-drystone", topicId: "ct-walls", seriesId: "s-walls", pillar: "history", tag: "The Record",
    title: "The dry-stone wall: endurance by movement", by: "Hana Mori", role: "Architect", mins: 26, ev: 5,
    mechanism: "A dry-stone wall is held by friction and weight, not mortar. When the ground shifts, the wall settles rather than cracks.",
    body: ["A dry-stone wall endures because it is allowed to move. Each stone is held by friction and weight, not glue.", "The masons call the inward lean the batter. I have started to think of it as humility made structural."],
    prompt: "What in your life holds because it is allowed to move a little?",
    date: "2026-11-09", transcript: [{ at: 90, text: "A dry-stone wall endures because it is allowed to move. Each stone is held by friction and weight, not glue." }, { at: 840, text: "The masons call the inward lean the batter. I have started to think of it as humility made structural." }], transcriptKind: "full",
  },
  {
    id: "c-humility", topicId: "ct-walls", seriesId: "s-walls", pillar: "philosophy",
    title: "Humility made structural", by: "Hana Mori", role: "Architect", mins: 22, ev: 5,
    mechanism: "", body: [], prompt: "", date: "2026-12-14", comingSoon: true, transcript: [], transcriptKind: "full",
  },
  {
    id: "c-fatigue", topicId: "ct-limits", pillar: "body", tag: "Bodily Mechanics",
    title: noakes.t, by: noakes.a, role: "Exercise physiologist", mins: 52, ev: noakes.ep,
    mechanism: noakes.mech, body: noakes.body, prompt: noakes.prompt, date: "2026-10-20",
    credit: { channel: "Westbrook Sports Science (sample)", platform: "YouTube" },
    transcript: [{ at: 300, text: "Athletes rarely reach true physiological limits." }, { at: 1500, text: "A productive hypothesis, not a settled mechanism." }], transcriptKind: "key",
  },
  {
    id: "c-pump", topicId: "ct-limits", pillar: "psychology",
    title: "Effort, reward and the decision to stop", by: "Northfield University Lectures", role: "University lecture (sample)", mins: 61, ev: 3,
    mechanism: "The brain weighs the cost of continuing against the expected reward. When the reward feels distant, effort feels heavier, even when the body has more to give.",
    body: ["A sample imported lecture, shown through its owner's official player, with key passages summarised in our own words."],
    prompt: "When did you last stop before you had to? What would have made continuing feel worth it?",
    date: "2026-10-24", credit: { channel: "Northfield University Lectures (sample)", platform: "YouTube" },
    transcript: [{ at: 420, text: "Effort is weighed against expected reward." }, { at: 2100, text: "Distant rewards make the same effort feel heavier." }], transcriptKind: "key",
  },
];
export const classTopicOf = (id: string) => CLASS_TOPICS.find((t) => t.id === id)!;
export const seriesOf = (id?: string) => SERIES.find((s) => s.id === id);

export const LIVE_NOW = {
  title: "What Makes a Thing Last?", editorialId: "endurance",
  blurb: "A seminar, not a stream. Listen, think, and offer one considered question. The hosts gather questions and answer the strongest together in the final twenty minutes.",
  hosts: [
    { name: "The editor", kind: "Host", badge: "Best in Class", cam: "seminar camera — host", bio: "Introduces the issue and keeps the session to its arc." },
    { name: "Mira Okonkwo-Hale", kind: "Fellow & Host", badge: "Physiotherapist · Fellow", cam: "seminar camera — fellow", bio: "A physiotherapist who has rehabilitated runners for a decade, and the author of the series Strength Across a Lifetime." },
  ],
  arc: [
    ["0:00", "Opening reflection", "Two minutes of quiet with tonight’s prompt", "Done"],
    ["0:10", "The dose that strengthens", "Hormesis and the cost of adaptation", "Done"],
    ["0:35", "Rest as the second half of training", "A Fellow’s view from the clinic", "Now"],
    ["1:10", "Your questions", "The hosts answer a handful together", "Next"],
  ] as [string, string, string, string][],
  reflection: "Think of something in your life you've kept going for more than a year. What is actually holding it up?",
  table: [
    { text: "If adaptation draws on a reserve, how do I know when mine is running low?", who: "Asked by a member studying Medicine" },
    { text: "Is there a difference between enduring something and maintaining it?", who: "Asked by a member studying Philosophy" },
  ],
};

export type Booked = { id: string; when: string; at: string; mins: number; title: string; host: string; series: string; pillar: PillarId };
export const SCHEDULE: Booked[] = [
  { id: "physio", when: "Thu 3 Dec · 19:00", at: "2026-12-03T19:00", mins: 60, title: "Ask a physio: strength after sixty", host: "Mira Okonkwo-Hale", series: "Strength Across a Lifetime", pillar: "body" },
  { id: "walls", when: "Thu 10 Dec · 19:00", at: "2026-12-10T19:00", mins: 60, title: "Walls that move", host: "Hana Mori", series: "Building to Last", pillar: "history" },
  { id: "seneca", when: "Thu 17 Dec · 19:00", at: "2026-12-17T19:00", mins: 90, title: "Rehearsing misfortune, with Seneca", host: "The editor", series: "This Issue's Editorial", pillar: "philosophy" },
];

/** A Fellow's series class that is live right now (sample: always "now" in this preview). */
export const LIVE_FELLOW = [
  {
    id: "stone-now", title: "Reading a stone wall", series: "Building to Last", pillar: "history" as PillarId, mins: 60,
    blurb: "A live walk-through of a dry-stone wall: what holds it, where it moves, and what that teaches about endurance.",
    hosts: [{ name: "Hana Mori", kind: "Fellow & Host", badge: "Architect · Fellow", cam: "camera — fellow", bio: "Draws and photographs structures that last. Author of the series Building to Last." }],
    arc: [
      ["0:00", "What you’re looking at", "The batter, the hearting and the through-stones", "Done"],
      ["0:20", "Where a wall moves", "Settling without cracking", "Now"],
      ["0:45", "Your questions", "The host answers a handful", "Next"],
    ] as [string, string, string, string][],
    reflection: "What in your life holds because it is allowed to move a little?",
    table: [{ text: "Do dry-stone walls need any upkeep at all?", who: "Asked by a member studying History" }],
  },
];

/* ---------- Members and The Commons ---------- */

export type Member = { id: string; name: string; role: string; bio: string; tier: "Classmate" | "Fellow" | "Host"; letters: boolean };
export const MEMBERS: Member[] = [
  { id: "m-mira", name: "Mira Okonkwo-Hale", role: "Physiotherapist, Lagos", bio: "Rehabilitates runners and writes about recovery.", tier: "Host", letters: true },
  { id: "m-hana", name: "Hana Mori", role: "Architect, Kyoto", bio: "Draws and photographs structures that last.", tier: "Host", letters: true },
  { id: "m-tomas", name: "Tomás Ferreira", role: "Poet and archivist, Porto", bio: "Writes poems beside primary sources.", tier: "Classmate", letters: true },
  { id: "m-ines", name: "Ines Varga", role: "Scientific illustrator, Vienna", bio: "Redraws old scientific plates from new evidence.", tier: "Classmate", letters: false },
  { id: "m-daniel", name: "Daniel Ashworth", role: "Nurse, Leeds", bio: "Records voice notes on the walk home from night shifts.", tier: "Classmate", letters: true },
  { id: "m-ravi", name: "Ravi Menon", role: "Medical student, Chennai", bio: "Keeps a sketchbook in the dissection lab.", tier: "Classmate", letters: true },
];
export const memberOf = (id: string) => MEMBERS.find((m) => m.id === id);

export type Format = "Write" | "Poem" | "Sketch" | "Voice Note";
export const FORMATS: Format[] = ["Write", "Poem", "Sketch", "Voice Note"];
/** How a finished note's format is labelled (owner, 30 Nov 2026). New notes keep the plain words. */
export const DONE: Record<Format, string> = { Write: "Written", Poem: "Poetic", Sketch: "Sketched", "Voice Note": "Voiced" };
export const done = (f: string) => DONE[f as Format] ?? f;

export type SharedNote = {
  id: string; by: string; format: Format; title: string; stand: string; date: string;
  pillar: PillarId; topicId: string; workId: string; body: string; plates?: string[]; dur?: string;
};

type SrcFolio = { id: string; t: string; by: string; medium: string; date: string; stand: string; body?: string[]; verse?: string; plates?: string[]; dur?: number; sources: string[] };
const MEMBER_BY_NAME: Record<string, string> = {
  "Mira Okonkwo-Hale": "m-mira", "Tomás Ferreira": "m-tomas", "Ines Varga": "m-ines",
  "Daniel Ashworth": "m-daniel", "Hana Mori": "m-hana", "Ravi Menon": "m-ravi",
};
const FORMAT_OF: Record<string, Format> = { Essay: "Write", Poetry: "Poem", Illustration: "Sketch", "Audio marginalia": "Voice Note", "Mixed media": "Sketch", Sketches: "Sketch" };
const isoOf = (d: string) => {
  const [day, mon, year] = d.split(" ");
  return `${year}-${String(MONTHS.indexOf(mon) + 1).padStart(2, "0")}-${day.padStart(2, "0")}`;
};

export const SHARED: SharedNote[] = (src.FOLIOS as SrcFolio[]).map((f) => {
  const w = WORKS[f.sources[0]];
  return {
    id: f.id, by: MEMBER_BY_NAME[f.by], format: FORMAT_OF[f.medium] ?? "Write", title: f.t, stand: f.stand,
    date: isoOf(f.date), pillar: w.pillar, topicId: w.topicId, workId: w.id,
    body: f.verse ?? (f.body ?? []).join("\n\n"), plates: f.plates,
    dur: f.dur ? `${Math.floor(f.dur / 60)}:${String(f.dur % 60).padStart(2, "0")}` : undefined,
  };
});

/* ---------- The member's own Studio (sample start) ---------- */

export type Note = {
  id: string; format: Format; title: string; body: string; workId: string; date: string;
  stamp?: string; img?: string; dur?: string; shared?: boolean;
};
type SrcEntry = { id: string; type: string; title: string; text: string; transcript?: string; src: string; date: string; dur?: string };
const ENTRY_FORMAT: Record<string, Format> = { Prose: "Write", Verse: "Poem", "Art Plate": "Sketch", Audio: "Voice Note" };
export const SEED_NOTES: Note[] = (src.ENTRIES as SrcEntry[]).map((e) => ({
  id: e.id, format: ENTRY_FORMAT[e.type], title: e.title, body: e.transcript || e.text,
  workId: e.src, date: isoOf(e.date), dur: e.dur,
}));

export const LEDGER = src.LEDGER as { who: string; where: string; passage: string; folio: string; date: string }[];

/* ---------- Tiers ---------- */

export const CLASSMATE = { notes: 6, pillars: 3, formats: 2 };

/** The title of an editorial topic or a Classes topic. */
export const topicTitle = (id: string) => EDITORIALS.find((e) => e.id === id)?.title ?? CLASS_TOPICS.find((t) => t.id === id)?.title ?? "";
export const topicDate = (id: string) => EDITORIALS.find((e) => e.id === id)?.start ?? CLASS_TOPICS.find((t) => t.id === id)?.date ?? "";
/** Where a note's work or class lives, for links and labels. */
/** Study guides for groups and schools (owner, 4 Dec 2026): three discussion questions per chapter (issues with
 *  chapters), or six for the whole issue. Printed as one page from /guides/<issue>. */
export const DISCUSSION: Record<string, { chapters?: Record<number, string[]>; whole?: string[] }> = {
  endurance: { chapters: {
    1: ["Calabrese says a small dose of stress can make a cell stronger. Where in your own life has a small difficulty made you stronger, and where has it simply worn you down?", "What is the difference between a dose that strengthens and one that harms? Who gets to decide?", "Selye spent his life on the stress response. Why might it matter that he described it as a general response rather than a specific one?"],
    2: ["Sapolsky says predictability, control and support change what stress does to us. Which of the three matters most to you, and why?", "A zebra’s stress switches off once the lion has gone. What keeps ours switched on?", "How could a classroom, a workplace or a family be built to give people more of all three?"],
    3: ["Seneca rehearsed poverty on purpose. Is practising misfortune wise, or is it a way of avoiding life’s good things?", "Thucydides describes what failed first in Athens during the plague. What fails first in a community under fear today?", "Can a city, like a person, train for hardship? What would that look like?"],
    4: ["The brain clears itself during sleep. What else in your life needs a quiet time for repair to happen?", "Why do people treat rest as weakness when it may be part of strength?", "Looking back over the issue, what single idea will you take with you? Write it in one sentence."],
  } },
  contagion: { whole: [
    "John Snow traced cholera to a water pump with a map. What made his way of thinking so powerful?", "McNeill argues that disease has shaped empires. Which event in history might have gone differently without an illness?",
    "Frankl found meaning in the worst conditions. Is meaning something we find, or something we make?", "How should a society balance freedom and safety during an epidemic?",
    "Which of the works changed your mind about something, even a little?", "If you could add one work to this issue, from any pillar, what would it be and why?",
  ] },
  habit: { whole: [
    "Aristotle says we become builders by building. What are you becoming by what you do every day?", "The marshmallow test is often used to talk about willpower. What else might it be measuring?",
    "Darwin saw habits in animals and people alike. Where is the line, if there is one?", "New research shows muscles remember training. What does it mean that our bodies keep a record of our habits?",
    "Which habit would you most like to build, and what is the very first small step?", "Is a good habit still a virtue if it no longer takes any effort?",
  ] },
};

/** Concept threads (owner, 4 Dec 2026): big ideas that recur across pillars, and everywhere each one appears.
 *  Making "across, not down" visible. Ids point at works, classes, shared notes and editorials. */
export type Concept = { id: string; name: string; line: string; works: string[]; classes: string[]; notes: string[]; editorials: string[]; related: string[] };
export const CONCEPTS: Concept[] = [
  { id: "hormesis", name: "Hormesis", line: "A small dose of stress that leaves a living thing stronger than before.",
    works: ["w-hormesis", "w-selye", "w-seneca", "f-glymph"], classes: ["c-muscle", "c-fatigue"], notes: ["fo-recovery"], editorials: ["endurance"], related: ["stress", "repair"] },
  { id: "stress", name: "Stress", line: "The body’s answer to demand: lifesaving in short bursts, harmful when it never switches off.",
    works: ["w-selye", "w-sapolsky", "w-hormesis", "w-marshmallow"], classes: ["c-pump", "c-fatigue"], notes: ["fo-stairs"], editorials: ["endurance"], related: ["hormesis", "endurance"] },
  { id: "endurance", name: "Endurance", line: "What lets a body, a mind, a wall or a city last.",
    works: ["w-thucydides", "w-seneca", "w-hormesis", "w-sapolsky"], classes: ["c-drystone", "c-humility", "c-tendons"], notes: ["fo-wall"], editorials: ["endurance"], related: ["repair", "stress"] },
  { id: "repair", name: "Repair and recovery", line: "The quiet work after effort, where adaptation actually happens.",
    works: ["f-glymph", "w-hormesis", "w-selye"], classes: ["c-tendons", "c-balance", "c-fatigue"], notes: ["fo-recovery", "fo-hands"], editorials: ["endurance"], related: ["hormesis", "habit"] },
  { id: "habit", name: "Habit and practice", line: "What we repeat becomes who we are: virtue, skill and self-control as things trained.",
    works: ["w-aristotle", "w-marshmallow", "w-darwin", "f-myo", "w-seneca"], classes: ["c-balance"], notes: [], editorials: ["habit"], related: ["repair"] },
  { id: "contagion", name: "Contagion and fear", line: "How diseases, panics and ideas spread, and what a society does under that pressure.",
    works: ["w-snow", "w-mcneill", "w-frankl", "f-plague", "w-thucydides"], classes: [], notes: ["fo-plague"], editorials: ["contagion"], related: ["endurance", "stress"] },
];
export const conceptsOf = (id: string) => CONCEPTS.filter((c) => c.works.includes(id) || c.classes.includes(id) || c.notes.includes(id));

/** Members' answers to each issue's big question, shown only after you've written your own ("write first, then see"; owner, 4 Dec 2026). Sample answers for now. */
export const ISSUE_ANSWERS: Record<string, { by: string; date: string; text: string }[]> = {
  endurance: [
    { by: "m-mira", date: "2026-11-12", text: "In my clinic, what endures is whatever is loaded a little, recovers, and is loaded again. Tendons, confidence, habits: none of them last by being protected. They last by being used just inside what they can bear, then given time. Endurance is a rhythm, not a wall." },
    { by: "m-tomas", date: "2026-11-15", text: "The archive taught me that paper outlasts the people who wrote on it only when someone keeps choosing to care for it. Things endure because a chain of small decisions keeps them in the world. A poem survives because it is read again." },
    { by: "m-daniel", date: "2026-11-19", text: "After nights on the ward I think a thing endures when it can fail a little without failing completely. Shifts end, people swap in, the routine carries what no single nurse could. It is the redundancy, the handing over, that lasts." },
    { by: "m-hana", date: "2026-11-24", text: "A dry-stone wall survives frost because each stone can move a little. The walls that crack are the ones built too rigid. I think endurance is flexibility with a shape you can return to." },
  ],
};

export const sourceOf = (id: string) => {
  const w = WORKS[id];
  if (w) return { title: w.title, href: `/work/${id}`, pillar: w.pillar, topicId: w.topicId };
  const c = CLASSES.find((x) => x.id === id);
  if (c) return { title: c.title, href: `/class/${id}`, pillar: c.pillar, topicId: c.topicId };
  const n = SHARED.find((x) => x.id === id);
  return n ? { title: n.title, href: `/commons?note=${id}`, pillar: n.pillar, topicId: n.topicId } : undefined;
};

// Reading and stewardship of words (owner, 4 Dec 2026; working notes in docs/ideas/concepts-and-context.md).
// One place for the frames, the translation stack, the six-step interpretation framework, the value order for words,
// the grading scale, the concept grid and the reading-practice passages. Every page that teaches reading uses these.
// All wording is the editor's draft and is not yet checked; the practice passages are made up, never real people.
import { CLASSES, WORKS, type PillarId } from "./content";

export type FrameId = "play" | "story" | "satire" | "opinion" | "persuasion" | "advert" | "instruction" | "fact";
export type Frame = { id: FrameId; name: string; what: string; lands: string; takeAs: string; never: string; example: string; rung: number };

/** The eight frames, from where words land lightest to where they land hardest. */
export const FRAMES: Frame[] = [
  { id: "play", name: "Play", rung: 1, what: "Games, jokes, performance, wordplay and much music.", lands: "The moment: enjoyment, imagination and practice.", takeAs: "Something to enjoy, then leave.", never: "Carry it into how you live.", example: "A comedian’s routine, a pun, a battle rap, a party game." },
  { id: "story", name: "Story", rung: 2, what: "Fiction, film, memoir and myth.", lands: "Your understanding of people and meaning.", takeAs: "Insight into how a life can go.", never: "Treat it as a plan or a promise.", example: "A novel, a film, a memoir of a hard year." },
  { id: "satire", name: "Satire", rung: 3, what: "Exaggeration that exposes a target.", lands: "Your judgement of whatever is being mocked.", takeAs: "A pointer at the target.", never: "Take its claims literally.", example: "A spoof news story, a cartoon, a sketch show." },
  { id: "opinion", name: "Opinion", rung: 4, what: "One person’s view.", lands: "Your consideration.", takeAs: "One view to weigh against others.", never: "Obey it, or treat it as fact.", example: "A column, a review, a post saying what someone thinks." },
  { id: "persuasion", name: "Persuasion", rung: 5, what: "Arguments, campaigns and speeches that want you to agree.", lands: "Your decision.", takeAs: "Reasons to check for yourself.", never: "Act on it without checking the reasons.", example: "A campaign speech, a charity appeal, a debate." },
  { id: "advert", name: "Advert", rung: 6, what: "Paid persuasion: someone gains if you agree.", lands: "Your money.", takeAs: "Persuasion from someone with something to sell.", never: "Treat its words (“life-changing”, “natural”) as fact.", example: "An advert, a sponsored post, a product page." },
  { id: "instruction", name: "Instruction", rung: 7, what: "Directions, guidance and procedures.", lands: "Your actions.", takeAs: "Steps to follow, if the source is competent and named.", never: "Follow an unaccountable source.", example: "A recipe, a safety procedure, a doctor’s advice." },
  { id: "fact", name: "Fact", rung: 8, what: "A report of how things are.", lands: "Your picture of reality.", takeAs: "Something to check, then build on.", never: "Accept it unchecked when the stakes are high.", example: "A measurement, a news report, a scientific finding." },
];
export const frameOf = (id: FrameId) => FRAMES.find((f) => f.id === id)!;

/** The translation stack: each layer translates the one below it, and each is looser than the last. */
export const STACK: { name: string; line: string }[] = [
  { name: "Energy", line: "The original state of everything." },
  { name: "The physical world", line: "What the universe made from energy: matter, forces, the ground under you." },
  { name: "Our senses", line: "The world translated into experience. We share the same senses as a species, so this layer is largely shared." },
  { name: "Words and culture", line: "Experience translated into language: the shared picture of the world we hand to each other. The most flexible layer." },
  { name: "Your interpretation", line: "Your own reading of everything above. The only layer you control." },
];

/** The six steps of the interpretation framework. */
export const STEPS: { name: string; ask: string; why: string }[] = [
  { name: "Name the frame", ask: "What was this made as?", why: "Read the label if there is one. If not, judge it: play, story, satire, opinion, persuasion, advert, instruction or fact." },
  { name: "Name your reading", ask: "What am I taking it as?", why: "If this doesn’t match step 1, stop. That is a context leak: words carried out of the place they were made for." },
  { name: "Apply the frame’s rule", ask: "How should this kind of thing be taken?", why: "Each frame has a way to take it and a thing never to do with it." },
  { name: "The me test", ask: "If I live by this, what follows for me?", why: "Follow it through to your own choices, habits and health." },
  { name: "The everyone test", ask: "If everyone acted, or read it, like this, would the world be better than it is today?", why: "The answer is yes, or a correction. If it’s a correction, say what it is and why the corrected way is good for everyone." },
  { name: "The dose", ask: "How much of this am I taking in, and how much am I passing on?", why: "Everything conditions us. One song is not a hundred a day for ten years." },
];

/** The order of values for words, like engineering’s safety, function, cost and appearance. */
export const VALUE_ORDER: { name: string; line: string }[] = [
  { name: "True to reality", line: "Does it keep our shared picture of the world accurate?" },
  { name: "Safe for others", line: "What does it do to people and the world if many take it this way?" },
  { name: "Useful", line: "Does it help us understand, adapt or build?" },
  { name: "Beautiful or entertaining", line: "Fully welcome, and never allowed to override the three above." },
];

export type GradeId = "precise" | "loose" | "stretched" | "inflated" | "weaponised";
/** How a word is used in a text (never a judgement of the person). */
export const GRADES: { id: GradeId; name: string; line: string; colour: string }[] = [
  { id: "precise", name: "Precise", line: "The right word, in its context, meaning what it says.", colour: "#1B4332" },
  { id: "loose", name: "Loose", line: "Casual, everyday use. Harmless; read it generously.", colour: "#4F6F52" },
  { id: "stretched", name: "Stretched", line: "Borrowed from another field to help explain, and clearly borrowed.", colour: "#B08D3C" },
  { id: "inflated", name: "Inflated", line: "A heavier word than the thing deserves. Each time, the word loses value.", colour: "#9A3412" },
  { id: "weaponised", name: "Weaponised", line: "Slides between meanings, or borrows a word’s weight, to win.", colour: "#7F1D1D" },
];
export const gradeOf = (id: GradeId) => GRADES.find((g) => g.id === id)!;
export const gradeIndex = (id: GradeId) => GRADES.findIndex((g) => g.id === id);

/* ---------- Frame labels on the library (the editor can change them on the Bench) ---------- */

const WORK_FRAMES: Record<string, FrameId> = { "w-seneca": "persuasion", "w-aristotle": "persuasion", "w-frankl": "story", "w-darwin": "fact", "w-thucydides": "fact", "w-mcneill": "fact" };
/** The frame a work or class starts with, before the editor changes it. */
export function defaultFrame(id: string): FrameId {
  if (WORK_FRAMES[id]) return WORK_FRAMES[id];
  const p: PillarId | undefined = WORKS[id]?.pillar ?? CLASSES.find((c) => c.id === id)?.pillar;
  return p === "philosophy" ? "persuasion" : "fact";
}

/* ---------- Concepts and context: the grid ---------- */

export type ContextId = "science" | "engineering" | "everyday" | "society" | "politics" | "media";
export const CONTEXTS: { id: ContextId; name: string }[] = [
  { id: "science", name: "Science" }, { id: "engineering", name: "Engineering & computing" }, { id: "everyday", name: "Everyday speech" },
  { id: "society", name: "Society & identity" }, { id: "politics", name: "Politics & law" }, { id: "media", name: "Advertising & media" },
];
export type Sense = { sense: string; example: string; grade: GradeId };
export type Concept = { id: string; word: string; core: string; senses: Partial<Record<ContextId, Sense>>; note?: string };

/** Words as rows, contexts as columns. The grade is how the word is most often used in that context. Draft, not yet checked. */
export const CONCEPT_GRID: Concept[] = [
  { id: "binary", word: "Binary", core: "Made of two parts or two options.", senses: {
    engineering: { sense: "A number system with two digits, 0 and 1, which computers use.", example: "“The file is stored in binary.”", grade: "precise" },
    science: { sense: "A pair, as in a binary star: two stars orbiting each other.", example: "“Sirius is a binary system.”", grade: "precise" },
    society: { sense: "The idea of two genders; “non-binary” describes people whose gender identity sits outside it.", example: "“They describe themselves as non-binary.”", grade: "precise" },
    everyday: { sense: "Any either/or choice, often to say a choice is too simple.", example: "“It’s not that binary.”", grade: "loose" },
    politics: { sense: "Used to dismiss an opponent’s view as simple-minded, without answering it.", example: "“That’s just binary thinking.”", grade: "weaponised" },
  } },
  { id: "stress", word: "Stress", core: "A force or strain on something.", senses: {
    engineering: { sense: "The force per unit area inside a material, measured in pascals.", example: "“The beam failed at a stress of 250 MPa.”", grade: "precise" },
    science: { sense: "The body’s response to a demand: hormones such as cortisol and adrenaline.", example: "“Short stress sharpens attention.”", grade: "stretched" },
    everyday: { sense: "Feeling under pressure or worried.", example: "“Work’s been stressful.”", grade: "loose" },
    media: { sense: "Something to fear or buy your way out of.", example: "“Banish stress for good with…”", grade: "inflated" },
  } },
  { id: "energy", word: "Energy", core: "The capacity to do work.", senses: {
    science: { sense: "A measurable quantity, in joules, that is never created or destroyed, only changed.", example: "“The ball’s energy turns to heat.”", grade: "precise" },
    engineering: { sense: "Power used over time, as on an electricity bill in kilowatt-hours.", example: "“The heater used 3 kWh.”", grade: "precise" },
    everyday: { sense: "How lively or tired you feel.", example: "“I’ve no energy today.”", grade: "loose" },
    media: { sense: "A vague force sold as healing or protective, with nothing measured.", example: "“Crystals that cleanse your energy.”", grade: "weaponised" },
  } },
  { id: "trauma", word: "Trauma", core: "Serious harm, and its lasting effect.", senses: {
    science: { sense: "In medicine, a serious physical injury; in psychology, a lasting response to a deeply distressing event.", example: "“The patient was admitted with head trauma.”", grade: "precise" },
    everyday: { sense: "Used for any bad or embarrassing experience.", example: "“That meeting was traumatic.”", grade: "inflated" },
    media: { sense: "Used to raise the stakes of a story or a quarrel.", example: "“Fans traumatised by finale.”", grade: "inflated" },
  }, note: "A clear case of concept creep: the wider a word is used, the less force it has for the people who need it." },
  { id: "theory", word: "Theory", core: "An explanation.", senses: {
    science: { sense: "A well-tested explanation that fits a large body of evidence, such as the theory of evolution.", example: "“Germ theory explains how infection spreads.”", grade: "precise" },
    everyday: { sense: "A hunch or guess.", example: "“I’ve got a theory about who did it.”", grade: "loose" },
    politics: { sense: "The everyday sense used against the scientific one, to make strong evidence sound like a guess.", example: "“Evolution is only a theory.”", grade: "weaponised" },
  } },
  { id: "literally", word: "Literally", core: "In the exact sense of the words.", senses: {
    everyday: { sense: "Used for emphasis, often about something that isn’t literal.", example: "“I literally died laughing.”", grade: "loose" },
    politics: { sense: "Used to make a claim sound exact when it isn’t.", example: "“They are literally destroying the country.”", grade: "inflated" },
  }, note: "A word now used for its own opposite. Harmless in a joke, costly when we need to say “this is exactly so”." },
  { id: "violence", word: "Violence", core: "Physical force meant to hurt or damage.", senses: {
    politics: { sense: "In law, the use or threat of physical force against a person.", example: "“He was charged with violent disorder.”", grade: "precise" },
    society: { sense: "Widened to include harm done through words or systems.", example: "“Silence is violence.”", grade: "stretched" },
    everyday: { sense: "Used for disagreement or criticism.", example: "“Her review was violent.”", grade: "inflated" },
  } },
  { id: "natural", word: "Natural", core: "Coming from nature, not made by people.", senses: {
    science: { sense: "Occurring without human making, which says nothing about whether it is safe.", example: "“Arsenic is natural.”", grade: "precise" },
    everyday: { sense: "Normal or to be expected.", example: "“It’s natural to feel nervous.”", grade: "loose" },
    media: { sense: "Used to suggest healthy, safe or good, without saying so.", example: "“100% natural ingredients.”", grade: "weaponised" },
  } },
  { id: "freedom", word: "Freedom", core: "Being able to act or choose without being stopped.", senses: {
    politics: { sense: "Specific rights set in law, such as freedom of speech and its legal limits.", example: "“Freedom of assembly is protected.”", grade: "precise" },
    engineering: { sense: "Degrees of freedom: the independent ways a part can move.", example: "“A robot arm with six degrees of freedom.”", grade: "precise" },
    everyday: { sense: "Feeling unconstrained.", example: "“The freedom of the open road.”", grade: "loose" },
    media: { sense: "Attached to products to borrow the word’s weight.", example: "“The freedom you deserve, only £9.99 a month.”", grade: "inflated" },
  } },
  { id: "evolution", word: "Evolution", core: "Gradual change over time.", senses: {
    science: { sense: "Change in living things across generations, by natural selection and other processes.", example: "“Antibiotic resistance is evolution we can watch.”", grade: "precise" },
    engineering: { sense: "Step-by-step improvement of a design.", example: "“The second version is an evolution of the first.”", grade: "stretched" },
    media: { sense: "Used for a new product or season.", example: "“The evolution of comfort.”", grade: "inflated" },
  } },
];

/* ---------- Reading practice: made-up passages to read and grade ---------- */

export type Passage = {
  id: string; title: string; kind: string; text: string; made: FrameId; word: string; wordGrade: GradeId;
  standard: { frame: string; word: string; me: string; everyone: string };
  /** Sample spread of how readers labelled it (marked as sample until accounts exist). */ sample: Partial<Record<FrameId, number>>;
};

export const PASSAGES: Passage[] = [
  { id: "p-glow", title: "Glow serum", kind: "From a product page", made: "advert", word: "natural", wordGrade: "weaponised",
    text: "Unlock your skin’s natural radiance. Our clinically inspired serum harnesses the power of nature to transform your skin overnight. Because you deserve to glow.",
    standard: { frame: "An advert: paid persuasion, written to sell.", word: "“Natural” suggests safe and good without saying either, and “clinically inspired” borrows the weight of a clinical trial without claiming one.", me: "If I buy on these words, I pay for a feeling, not a result anyone has shown.", everyone: "A correction: if everyone read adverts as fact, every word like “natural” or “clinical” would lose its meaning. Read it as an offer and look for evidence." },
    sample: { advert: 71, persuasion: 18, fact: 7, opinion: 4 } },
  { id: "p-ministry", title: "Ministry announces", kind: "From a spoof news site", made: "satire", word: "literally", wordGrade: "loose",
    text: "The Ministry of Time confirmed today that Monday will be moved to Thursday to “spread the misery more fairly”. A spokesperson said commuters were literally counting the days.",
    standard: { frame: "Satire: exaggeration pointing at how people feel about the working week.", word: "“Literally” is loose here and part of the joke.", me: "Nothing follows for me except a laugh and maybe a thought about Mondays.", everyone: "Yes, as long as it’s read as satire. Shared as real news, it would be a context leak." },
    sample: { satire: 64, play: 21, fact: 9, opinion: 6 } },
  { id: "p-bars", title: "Run the block", kind: "Lyrics from a made-up song", made: "play", word: "war", wordGrade: "inflated",
    text: "Pull up on the corner, every street a war, run the block like a general, nobody ask what for.",
    standard: { frame: "Play: performance and wordplay, meant for the moment.", word: "“War” is inflated: a heavy word for local life, which is part of the style.", me: "One listen changes little. Taken as a way to live, it points at real harm.", everyone: "A correction: if everyone took it as a guide to living, streets would be more dangerous. The dose matters: one song is not the only song for years." },
    sample: { play: 46, story: 22, persuasion: 18, fact: 14 } },
  { id: "p-speech", title: "Our town deserves better", kind: "From a made-up campaign speech", made: "persuasion", word: "violence", wordGrade: "inflated",
    text: "When the council closed our library, it was an act of violence against every child in this town. Vote for me, and I will reopen it in my first month.",
    standard: { frame: "Persuasion: a speech asking for your vote.", word: "“Violence” is inflated: closing a library harms a town, but it is not physical force. The heavy word is there to stir feeling.", me: "If I vote on this, I vote on a feeling. I should check whether reopening it in a month is possible and how it would be paid for.", everyone: "A correction: if everyone accepted inflated words in speeches, “violence” would mean nothing when real violence happens. Take the reasons, check them, then decide." },
    sample: { persuasion: 69, opinion: 17, fact: 10, advert: 4 } },
  { id: "p-isolate", title: "Before you change a light fitting", kind: "From a made-up safety guide", made: "instruction", word: "dead", wordGrade: "precise",
    text: "Switch off the circuit at the consumer unit and lock it off. Prove your tester on a known live source, test the fitting to prove it is dead, then prove your tester again.",
    standard: { frame: "Instruction: steps to follow, from a source that should be competent and named.", word: "“Dead” is precise: in electrical work it means no voltage present, proven by test.", me: "If I follow this, I stay safe. If I skip a step, I could be hurt.", everyone: "Yes: if everyone followed this, nobody would be hurt changing a light. Check the guide comes from a competent source." },
    sample: { instruction: 88, fact: 10, opinion: 2 } },
  { id: "p-study", title: "Sleep and memory", kind: "From a made-up news report", made: "fact", word: "proves", wordGrade: "inflated",
    text: "A new study of 40 students proves that sleeping less than six hours ruins your memory. Researchers found that the group sleeping less scored 12% lower on a word test.",
    standard: { frame: "Fact: a report of a finding, which still needs checking.", word: "“Proves” is inflated: one small study suggests; it does not prove. “Ruins” stretches a 12% lower score.", me: "It’s worth sleeping well, but one study of 40 people shouldn’t frighten me.", everyone: "A correction: if every report said “proves”, readers would stop trusting real proof. Check the size of the study and whether others agree." },
    sample: { fact: 58, persuasion: 22, opinion: 15, advert: 5 } },
  { id: "p-column", title: "Why I stopped using my phone at dinner", kind: "From a made-up column", made: "opinion", word: "addicted", wordGrade: "stretched",
    text: "I was addicted to my phone. Every meal, I’d check it between mouthfuls. A month ago I started leaving it in the hall, and our dinners have never been better.",
    standard: { frame: "Opinion: one person’s experience and view.", word: "“Addicted” is stretched: borrowed from medicine to describe a strong habit. Fair in a personal column, as long as it isn’t read as a diagnosis.", me: "I might try it and see if it helps me too.", everyone: "Yes: if everyone read this as one view and tried it for themselves, little harm and maybe some good." },
    sample: { opinion: 61, story: 24, persuasion: 12, fact: 3 } },
  { id: "p-winter", title: "The winter my father walked", kind: "From a made-up memoir", made: "story", word: "unbreakable", wordGrade: "loose",
    text: "That winter my father walked to the factory every morning, four miles each way, because the bus fare would have been our bread. We thought he was unbreakable. He wasn’t; he was simply tired and kept going.",
    standard: { frame: "Story: a memoir, meant to give insight, not instructions.", word: "“Unbreakable” is loose, and the writer corrects it in the next sentence.", me: "It tells me something about endurance and what people carry quietly.", everyone: "Yes: taken as insight, it helps. Taken as a rule (“always push through”), it would need a correction." },
    sample: { story: 79, opinion: 12, fact: 9 } },
];

export type Reading = { made: FrameId; taken: FrameId; me: string; everyone: "yes" | "correction"; correction: string; grade: GradeId; at: string };
/** Marked against the standard: the frame it was made as, and the word's grade within one step. */
export function markReading(p: Passage, r: Reading) {
  const frame = r.made === p.made;
  const word = Math.abs(gradeIndex(r.grade) - gradeIndex(p.wordGrade)) <= 1;
  const leak = r.taken !== r.made;
  return { frame, word, leak, score: (frame ? 1 : 0) + (word ? 1 : 0) };
}
/** Levels of the reading skill, from passages read in line with the standard (both marks). */
export const LEVELS: { name: string; from: number; line: string }[] = [
  { name: "Starting out", from: 0, line: "Read your first passages and compare your reading with the standard." },
  { name: "Finding your feet", from: 2, line: "You can name most frames. Now watch the words." },
  { name: "Steady reader", from: 5, line: "You read frames and words in line with the standard most of the time." },
  { name: "Careful reader", from: 8, line: "Every passage read in line with the standard." },
];
export const levelFor = (good: number) => [...LEVELS].reverse().find((l) => good >= l.from)!;

/** Words from the grid found in a piece of writing (for the "Which sense do you mean?" prompt). */
export function gridWordsIn(text: string) {
  const t = text.toLowerCase();
  return CONCEPT_GRID.filter((c) => new RegExp(`\\b${c.word.toLowerCase()}`).test(t));
}

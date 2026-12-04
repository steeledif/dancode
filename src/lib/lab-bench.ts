// Sample figures for the owner's Frame Lab screens on the Curator's Bench (from the owner's Claude Design canvas,
// 4 Dec 2026). Every figure here is made up and shown as "sample data" until real sorts are saved.
import type { FrameId } from "./reading";

export const AGREE: Record<FrameId, number> = { play: 74, story: 77, satire: 58, opinion: 66, persuasion: 61, advert: 91, instruction: 88, fact: 84 };
/** How often two frames are mixed up (percent); pairs not listed are about 3%. */
export const MIXUPS: Record<string, number> = { "opinion|satire": 40, "opinion|persuasion": 27, "advert|persuasion": 19, "play|story": 18, "fact|instruction": 15, "fact|opinion": 14, "advert|story": 9 };
export const mixOf = (a: FrameId, b: FrameId) => MIXUPS[[a, b].sort().join("|")] ?? 3;
/** Most common answer to each "what it wants" question, per frame. */
export const WANTS_BY_FRAME: Record<FrameId, [string, string, string]> = {
  play: ["laugh 86%", "No 79%", "No 88%"], story: ["feel 71%", "Partly 48%", "No 83%"], satire: ["laugh 64%", "No 52%", "No 85%"],
  opinion: ["think 58%", "Partly 55%", "No 80%"], persuasion: ["believe something 67%", "Yes 49%", "Can't tell 46%"],
  advert: ["buy 92%", "Yes 44%", "Yes 90%"], instruction: ["do something 81%", "Yes 87%", "No 76%"], fact: ["think 62%", "Yes 93%", "No 84%"],
};
export const QUALITY = { total: 1280, set: [{ why: "Always tapped the same button", n: 41 }, { why: "Too fast to have watched", n: 38 }, { why: "Didn't finish", n: 17 }] };
/** Agreement with the set-aside sorts put back in (no frame moves by more than 2 points). */
export const AGREE_WITH_ALL: Record<FrameId, number> = { play: 73, story: 76, satire: 57, opinion: 64, persuasion: 60, advert: 90, instruction: 87, fact: 83 };
export const NAMES = [{ name: "Review", also: "test, try-out", n: 14 }, { name: "Rant", also: "moan, having a go", n: 11 }, { name: "Wind-up", also: "prank, joke on someone", n: 9 }, { name: "Announcement", also: "notice", n: 5 }];
export const GROUPS = [{ name: "Selling me something", match: "lines up with Advert" }, { name: "Just for a laugh", match: "Play and Satire together" }, { name: "Teaching me", match: "lines up with Instruction" }, { name: "Someone's take", match: "Opinion and Persuasion together" }];
export const SPLITS = [{ name: "Football rant to camera", split: "Opinion 52 · Satire 41" }, { name: "“My first van”", split: "Story 48 · Advert 45" }, { name: "Man tests a £20 drill", split: "Opinion 44 · Advert 38" }];
export const LIBRARY = [
  { name: "Spoof weather forecast", kind: "YouTube", topic: "Comedy", range: "0:10–0:42", sorts: 20 },
  { name: "Man tests a £20 drill", kind: "YouTube", topic: "DIY", range: "1:05–1:43", sorts: 18 },
  { name: "“My first van”", kind: "Written post", topic: "Work", range: "—", sorts: 17 },
  { name: "Football rant to camera", kind: "YouTube", topic: "Sport", range: "0:00–0:45", sorts: 14 },
  { name: "How to bleed a radiator", kind: "Best in Class video", topic: "DIY", range: "2:10–3:00", sorts: 12 },
  { name: "New trainers, “out now”", kind: "YouTube", topic: "Style", range: "0:00–0:20", sorts: 9 },
  { name: "Gran tells a wartime story", kind: "YouTube", topic: "History", range: "3:30–4:20", sorts: 4 },
];
export const TYPED = [
  { kind: "None of these fit", clip: "Man tests a £20 drill", text: "A review" }, { kind: "Why?", clip: "Man tests a £20 drill", text: "Feels like he's being paid" },
  { kind: "None of these fit", clip: "Football rant to camera", text: "Having a moan" }, { kind: "None of these fit", clip: "Council budget explained", text: "A notice" },
  { kind: "Why?", clip: "“My first van”", text: "It ends with a price" }, { kind: "None of these fit", clip: "Pub quiz blooper", text: "A wind-up" },
];
export const GOLD_TALLY: Record<FrameId, number> = { play: 8, story: 7, satire: 3, opinion: 6, persuasion: 4, advert: 10, instruction: 6, fact: 5 };
export const DRIFT = { weeks: [100, 90, 90, 80, 90, 70, 80, 90], seen: 46, overall: 86, recent: 82,
  misses: [{ name: "Charity appeal with a story", what: "said Story · gold Persuasion" }, { name: "Man tests a £20 drill", what: "said Advert · gold Opinion" }, { name: "Football rant to camera", what: "said Satire · gold Opinion" }] };

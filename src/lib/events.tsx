"use client";
// Best in Class Events (owner, 4 Dec 2026). The fun, in-person side: small, well-run gatherings, each tied to a pillar
// or the current issue, where what people make flows back into the site. HIDDEN until the owner switches it on once
// membership reaches a number they choose; until then the site shows only "Events are coming" and a way to say
// "tell me when events start near me". The owner can preview the full pages in this browser from the Bench.
// Booking turns on later (accounts and Stripe). Everything here is sample content.
import { useEffect, useState } from "react";
import type { PillarId } from "./content";

export type EventTypeId = "paint" | "poetry" | "talk" | "move" | "retreat" | "supper" | "walk" | "club" | "workshop" | "screening" | "online";
export const EVENT_TYPES: { id: EventTypeId; name: string; line: string; feel: string; colour: string; pillar?: PillarId; core?: boolean }[] = [
  { id: "paint", name: "Sip and Paint", line: "An evening painting a theme from the current issue, with a drink.", feel: "Relaxed and social. No skill needed.", colour: "#9A3412", core: true },
  { id: "poetry", name: "Poetry Evening", line: "Readings and an open mic. Read a poem you shared in the Commons, or just listen.", feel: "Warm and candlelit.", colour: "#6E3157", pillar: "philosophy", core: true },
  { id: "talk", name: "Talks and Lectures", line: "A Fellow or guest speaks, then questions, run under the Civil Standards.", feel: "Thoughtful, like a good evening lecture.", colour: "#1B4332", core: true },
  { id: "move", name: "Move and Breathe", line: "Yoga, breathwork or a mindful walk, linked to The Body.", feel: "Calm and restorative.", colour: "#3F7330", pillar: "body", core: true },
  { id: "retreat", name: "Retreats", line: "A weekend away: reading, walking, writing, yoga, good food, phones off.", feel: "The flagship experience.", colour: "#B08D3C", core: true },
  { id: "supper", name: "Supper Club", line: "A long-table dinner around one question from the issue.", feel: "Good food, better conversation.", colour: "#7C2D12" },
  { id: "walk", name: "Walking Seminar", line: "A philosophy walk, with stops to talk.", feel: "Fresh air and slow thinking.", colour: "#4F6B3A" },
  { id: "club", name: "Book Club in Person", line: "The Editorial Book Club, meeting face to face.", feel: "Like your club, round a table.", colour: "#2F4858" },
  { id: "workshop", name: "Making Workshop", line: "Make something by hand, like binding your own commonplace book.", feel: "Hands busy, mind quiet.", colour: "#8A5A2B" },
  { id: "screening", name: "Screening and Discussion", line: "A film or documentary, then conversation.", feel: "An evening at the pictures, with talk after.", colour: "#18181B" },
  { id: "online", name: "Online Live", line: "For members far from an event: join from home.", feel: "Nobody left out.", colour: "#3F3E3A" },
];
export const typeOf = (id: EventTypeId) => EVENT_TYPES.find((t) => t.id === id)!;

export type BicEvent = {
  id: string; type: EventTypeId; title: string; date: string; time: string; ends?: string; nights?: number;
  place: string; town: string; online?: boolean; host: string; price: number; // pence, 0 = free
  places: "open" | "few" | "full"; summary: string; plan: [string, string][]; bring: string[]; access: string[]; earlyFor?: "Classmate" | "Fellow";
};
export const SAMPLE_EVENTS: BicEvent[] = [
  { id: "paint-endure", type: "paint", title: "Painting what endures", date: "2027-02-12", time: "19:00", ends: "21:30", place: "The Drawing Room, Kings Cross", town: "London", host: "Hana Mori", price: 3500, places: "few",
    summary: "Paint something that has lasted: a wall, a tree, a face. Everything is provided, including a glass of wine or something soft.",
    plan: [["19:00", "Arrive, a drink, and the question: what lets a thing endure?"], ["19:20", "A short demonstration"], ["19:40", "Paint"], ["21:00", "Look at each other’s work, if you want to"]],
    bring: ["Nothing: aprons, paints and canvases are provided"], access: ["Step-free entrance", "Accessible toilet", "Seats with backs"], earlyFor: "Classmate" },
  { id: "poetry-winter", type: "poetry", title: "Winter Poems", date: "2027-01-28", time: "19:30", ends: "21:30", place: "The Crypt Café, St Martin’s", town: "London", host: "Mira Okonkwo-Hale", price: 800, places: "open",
    summary: "Eight readers, then an open mic. Bring a poem you have written here, or someone else’s that you love.",
    plan: [["19:30", "Doors and candles"], ["19:45", "Readings"], ["20:40", "Open mic (sign up on the night)"], ["21:30", "Close"]],
    bring: ["A poem, if you’d like to read"], access: ["Lift to the lower floor", "Hearing loop"] },
  { id: "talk-memory", type: "talk", title: "Can we trust our memories?", date: "2027-02-03", time: "18:30", ends: "20:00", place: "Friends Meeting House", town: "Manchester", host: "Dr Ines Varga", price: 0, places: "open",
    summary: "A Fellow on how memory rebuilds itself every time we recall something, then forty minutes of questions.",
    plan: [["18:30", "Talk"], ["19:15", "Questions, under the Civil Standards"], ["20:00", "Close"]],
    bring: ["A notebook, or your phone with My Studio open"], access: ["Step-free", "Live captions on the screen"] },
  { id: "move-morning", type: "move", title: "Morning yoga and the breath", date: "2027-02-20", time: "09:00", ends: "10:30", place: "Sefton Park Palm House", town: "Liverpool", host: "Tomás Ferreira", price: 1200, places: "open",
    summary: "Gentle yoga for every body, and ten minutes on what the breath does to the nervous system.",
    plan: [["09:00", "Arrive and settle"], ["09:10", "Yoga"], ["10:00", "Breath, and a short talk"], ["10:30", "Tea"]],
    bring: ["A mat if you have one (a few to borrow)", "Comfortable clothes"], access: ["Step-free", "Chairs for chair yoga"] },
  { id: "retreat-spring", type: "retreat", title: "A spring weekend in the Dales", date: "2027-04-16", time: "16:00", nights: 2, place: "A farmhouse near Malham", town: "Yorkshire Dales", host: "The editor", price: 29500, places: "few",
    summary: "Two nights, three meals a day, phones in a basket. Mornings of yoga and reading, afternoons walking, evenings writing by the fire.",
    plan: [["Friday", "Arrive, supper, an opening question"], ["Saturday", "Yoga, reading, a long walk, a supper club"], ["Sunday", "Writing morning, lunch, home"]],
    bring: ["Walking boots and a waterproof", "Something to read"], access: ["Ground-floor rooms available: please ask"], earlyFor: "Classmate" },
  { id: "supper-question", type: "supper", title: "Supper: What do we owe the future?", date: "2027-03-05", time: "19:00", ends: "22:00", place: "A long table at Ox Barn", town: "Bristol", host: "Daniel Ashworth", price: 4500, places: "open",
    summary: "Three courses and one question. Twelve seats.",
    plan: [["19:00", "Arrive"], ["19:30", "Supper and the question"], ["22:00", "Close"]], bring: ["An appetite"], access: ["Step-free", "Tell us about any diet when you book"] },
  { id: "walk-ethics", type: "walk", title: "A walk with the Stoics", date: "2027-03-13", time: "10:00", ends: "13:00", place: "Meet at Arthur’s Seat car park", town: "Edinburgh", host: "Ravi Menon", price: 0, places: "open",
    summary: "Five miles, four stops, four short readings.", plan: [["10:00", "Meet"], ["10:15", "Walk and talk"], ["13:00", "Lunch nearby, if you’d like"]],
    bring: ["Walking shoes", "Water"], access: ["Some steep paths: a shorter route is offered"] },
  { id: "online-club", type: "online", title: "The Editorial Book Club, live", date: "2027-02-08", time: "20:00", ends: "21:00", place: "Online", town: "Online", online: true, host: "The editor", price: 0, places: "open",
    summary: "Chapter 3 of the current issue, together, with cameras optional.", plan: [["20:00", "Welcome"], ["20:05", "The chapter's question"], ["21:00", "Close"]],
    bring: ["Your answer, written first"], access: ["Live captions"] },
];
export const eventById = (id: string) => SAMPLE_EVENTS.find((e) => e.id === id);
export const priceText = (p: number) => (p ? `£${(p / 100).toFixed(p % 100 ? 2 : 0)}` : "Free");
export const PLACES_TEXT = { open: "Places available", few: "A few places left", full: "Full: join the waiting list" } as const;

/** Sample interest from the "tell me when" form (the real figures come from the database). */
export const SAMPLE_INTEREST: { town: string; types: EventTypeId[]; n: number }[] = [
  { town: "London", types: ["paint", "poetry", "talk", "supper"], n: 64 }, { town: "Manchester", types: ["talk", "move", "walk"], n: 23 },
  { town: "Bristol", types: ["supper", "paint", "retreat"], n: 18 }, { town: "Edinburgh", types: ["walk", "poetry"], n: 15 },
  { town: "Leeds", types: ["move", "retreat"], n: 11 }, { town: "Online", types: ["online", "talk"], n: 40 },
];
export const SAMPLE_MEMBERS = 312;

type Interest = { town: string; types: EventTypeId[]; date: string };
type Saved = { preview: boolean; live: boolean; threshold: number; cityThreshold: number; interest: Interest | null; saved: string[] };
const KEY = "bic-events-v1";
const START: Saved = { preview: false, live: false, threshold: 500, cityThreshold: 50, interest: null, saved: [] };
const subs = new Set<(s: Saved) => void>();
let cache: Saved | null = null;
function read(): Saved { if (cache) return cache; try { const r = localStorage.getItem(KEY); cache = r ? { ...START, ...JSON.parse(r) } : START; } catch { cache = START; } return cache!; }

/** Events settings and your interest. Shared across components on the page. */
export function useEvents() {
  const [s, setS] = useState<Saved>(START);
  const [ready, setReady] = useState(false);
  useEffect(() => { setS(read()); setReady(true); const f = (x: Saved) => setS(x); subs.add(f); return () => { subs.delete(f); }; }, []);
  const set = (p: Partial<Saved>) => { const next = { ...read(), ...p }; cache = next; try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* fine */ } subs.forEach((f) => f(next)); };
  return {
    ...s, ready, set,
    /** Can this browser see the full events pages? */
    open: s.live || s.preview,
    toggleSaved: (id: string) => set({ saved: read().saved.includes(id) ? read().saved.filter((x) => x !== id) : [...read().saved, id] }),
  };
}

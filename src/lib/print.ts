// Printed copies of the commonplace book (owner, 4 Dec 2026: paid professional printing through Lulu, priced by
// page count, size and binding). Until the Lulu account is connected, these are ESTIMATES only: Lulu's own
// cost-calculation answers will replace PRINT_COST when ordering opens. Change the margins here.

export type SizeId = "pocket" | "a5" | "trade" | "a4";
export type BindingId = "paperback" | "hardback";

/** Sizes Lulu prints (trim sizes). wordsPerPage = how much of a note fits on a page at our type size. */
export const SIZES: { id: SizeId; name: string; mm: string; note: string; wordsPerPage: number; ratio: number }[] = [
  { id: "pocket", name: "Pocket", mm: "108 × 175 mm", note: "Fits a coat pocket", wordsPerPage: 190, ratio: 175 / 108 },
  { id: "a5", name: "A5", mm: "148 × 210 mm", note: "The usual notebook size", wordsPerPage: 290, ratio: 210 / 148 },
  { id: "trade", name: "Novel", mm: "152 × 229 mm (6 × 9 in)", note: "Like most paperbacks on a shelf", wordsPerPage: 330, ratio: 229 / 152 },
  { id: "a4", name: "A4", mm: "210 × 297 mm", note: "Large, best for sketches", wordsPerPage: 520, ratio: 297 / 210 },
];

export const BINDINGS: { id: BindingId; name: string; note: string; minPages: number }[] = [
  { id: "paperback", name: "Paperback", note: "Soft matte cover, glued spine", minPages: 32 },
  { id: "hardback", name: "Hardback", note: "Rigid printed cover, made to last", minPages: 24 },
];

/** Rough print costs in pence, from published guides (Dec 2026). NOT Lulu's live prices. */
export const PRINT_COST: Record<BindingId, { base: number; perPage: number; bigBase: number }> = {
  paperback: { base: 300, perPage: 1.6, bigBase: 450 },
  hardback: { base: 900, perPage: 1.6, bigBase: 1150 },
};
export const POSTAGE_UK = 399;
/** What the site keeps per copy (owner to confirm). */
export const MARGIN: Record<BindingId, number> = { paperback: 600, hardback: 1000 };

/** Printed pages for a book of this many words, images and parts, at this size (always even, at least the binding minimum). */
export function pagesFor(size: SizeId, binding: BindingId, words: number, images: number, parts: number, cites: number) {
  const s = SIZES.find((x) => x.id === size)!;
  const body = Math.ceil(words / s.wordsPerPage) + images + parts * 2; // each part opens on a fresh spread
  const raw = 4 + body + (cites ? 2 + Math.ceil(cites / Math.max(2, Math.round(s.wordsPerPage / 120))) : 0); // title, contents
  const min = BINDINGS.find((b) => b.id === binding)!.minPages;
  const n = Math.max(min, raw);
  return n + (n % 2);
}

export function estimate(size: SizeId, binding: BindingId, pages: number) {
  const c = PRINT_COST[binding];
  const print = Math.round((size === "a4" ? c.bigBase : c.base) + pages * c.perPage * (size === "a4" ? 1.4 : 1));
  const total = print + POSTAGE_UK + MARGIN[binding];
  return { print, postage: POSTAGE_UK, margin: MARGIN[binding], total: Math.ceil(total / 50) * 50 - 1 }; // ends in 49p or 99p
}

export const pounds = (p: number) => `£${(p / 100).toFixed(2)}`;

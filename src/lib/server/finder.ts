// Shared bits for the lecture finder's server routes (YouTube, Internet Archive, Wikimedia Commons).
import type { PillarId } from "@/lib/content";

const GUESS: [PillarId, RegExp][] = [
  ["medicine", /\b(medic|clinic|disease|vaccin|immun|doctor|patient|health|cancer|drug|surgery|nurs)/i],
  ["psychology", /\b(psycholog|mind|brain|behavio|memory|emotion|stress|anxiety|habit|neuro|cogniti)/i],
  ["philosophy", /\b(philosoph|stoic|ethic|moral|seneca|aristotle|plato|virtue|meaning|logic)/i],
  ["history", /\b(histor|roman|empire|ancient|war|civili|medieval|archae|city|cities|plague|build)/i],
  ["frontier", /\b(space|universe|quantum|future|artificial|frontier|physics|cosmo|climate)/i],
  ["body", /\b(body|muscle|exercise|strength|fitness|running|sleep|nutrition|cell|biolog|evolution|anatomy)/i],
];
export const guessPillar = (text: string): PillarId => GUESS.find(([, r]) => r.test(text))?.[0] ?? "frontier";
export const plain = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&#039;/g, "’").replace(/&quot;/g, "\"").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

/** A licence address or short name in plain words, and whether it is clearly free to use (public domain or Creative Commons). */
export function licenceOf(raw: string | undefined): { licence: string; free: boolean } {
  const s = (raw ?? "").trim();
  if (!s) return { licence: "Licence not stated", free: false };
  if (/publicdomain|public domain|^pd\b|cc0|zero/i.test(s)) return { licence: /cc0|zero/i.test(s) ? "CC0 (public domain)" : "Public domain", free: true };
  const m = s.match(/creativecommons\.org\/licenses\/([a-z-]+)\/([\d.]+)/i);
  if (m) return { licence: `CC ${m[1].toUpperCase()} ${m[2]}`, free: true };
  if (/^cc[ -]/i.test(s)) return { licence: s.toUpperCase().replace(/^CC[ -]/, "CC "), free: true };
  return { licence: s.slice(0, 60), free: false };
}

/** "1:02:03", "45:00", "3723" or "3723.5 s" → whole minutes. */
export function minutesOf(raw: unknown): number {
  const s = String(Array.isArray(raw) ? raw[0] : raw ?? "").trim();
  if (!s) return 0;
  if (/^\d+(\.\d+)?\s*s?$/.test(s)) return Math.round(parseFloat(s) / 60);
  const parts = s.split(":").map(Number);
  if (parts.some(isNaN)) return 0;
  const secs = parts.reduce((a, b) => a * 60 + b, 0);
  return Math.round(secs / 60);
}

export const UA = { "User-Agent": "BestInClass/1.0 (lecture finder for a free learning site)" };

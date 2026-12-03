// Lecture search through YouTube (owner, 3 Dec 2026). The key stays on the server (YOUTUBE_API_KEY in Vercel);
// the browser only ever sees the results. One search costs about 101 of the 10,000 free daily units, so results
// are cached for an hour. Without a key it answers { live: false } and the finder keeps to its sample lectures.
import type { Found } from "@/lib/lecture-samples";
import type { PillarId } from "@/lib/content";

export const dynamic = "force-dynamic";

/** YouTube's own short reason for a refusal (never includes the key). */
function reasonOf(status: number, body: string) {
  try {
    const e = (JSON.parse(body) as { error?: { message?: string; errors?: { reason?: string }[]; details?: { reason?: string }[] } }).error;
    const r = e?.details?.[0]?.reason ?? e?.errors?.[0]?.reason ?? "";
    return `${status}${r ? `, ${r}` : ""}${e?.message ? `: ${e.message.replace(/key=[^&\s]+/g, "key=…").slice(0, 160)}` : ""}`;
  } catch { return String(status); }
}

const GUESS: [PillarId, RegExp][] = [
  ["medicine", /\b(medic|clinic|disease|vaccin|immun|doctor|patient|health|cancer|drug|surgery|nurs)/i],
  ["psychology", /\b(psycholog|mind|brain|behavio|memory|emotion|stress|anxiety|habit|neuro|cogniti)/i],
  ["philosophy", /\b(philosoph|stoic|ethic|moral|seneca|aristotle|plato|virtue|meaning|logic)/i],
  ["history", /\b(histor|roman|empire|ancient|war|civili|medieval|archae|city|cities|plague|build)/i],
  ["frontier", /\b(space|universe|quantum|future|ai\b|artificial|frontier|physics|cosmo|climate|sleep research)/i],
  ["body", /\b(body|muscle|exercise|strength|fitness|running|sleep|nutrition|cell|biolog|evolution|anatomy)/i],
];
const guessPillar = (text: string): PillarId => GUESS.find(([, r]) => r.test(text))?.[0] ?? "frontier";
const minutes = (iso: string) => { const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/); return m ? Math.round((+(m[1] ?? 0)) * 60 + (+(m[2] ?? 0)) + (+(m[3] ?? 0)) / 60) : 0; };
const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&#39;/g, "’").replace(/&quot;/g, "\"").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

export async function GET(req: Request) {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return Response.json({ live: false });
  const u = new URL(req.url);
  const person = (u.searchParams.get("person") ?? "").trim().slice(0, 80);
  const topic = (u.searchParams.get("topic") ?? "").trim().slice(0, 80);
  const length = u.searchParams.get("length"); // "any" | "medium" (4–20 min) | "long" (20 min +)
  if (!person && !topic) return Response.json({ live: true, items: [] });
  const q = [person && `"${person}"`, topic, !/lecture|talk|class/i.test(topic) ? "lecture" : ""].filter(Boolean).join(" ");
  try {
    const s = new URL("https://www.googleapis.com/youtube/v3/search");
    Object.entries({ part: "snippet", type: "video", maxResults: "25", q, safeSearch: "strict", relevanceLanguage: "en", key,
      ...(length === "long" ? { videoDuration: "long" } : {}) }).forEach(([k, v]) => s.searchParams.set(k, v));
    const sr = await fetch(s, { next: { revalidate: 3600 } });
    if (!sr.ok) {
      const why = await sr.text().catch(() => "");
      const error = sr.status === 400 && /API key not valid|keyInvalid/i.test(why) ? "The YouTube key isn’t working. Check the YOUTUBE_API_KEY value in Vercel, then redeploy."
        : sr.status === 403 && /quota/i.test(why) ? "YouTube’s free daily allowance has been used up. It resets at about 8am UK time."
        : sr.status === 403 ? "The YouTube key isn’t allowed to search. In Google Cloud, check that YouTube Data API v3 is enabled and ticked on the key."
        : `YouTube said no (${reasonOf(sr.status, why)}).`;
      console.error("YouTube search failed", sr.status, why.slice(0, 500));
      return Response.json({ live: true, error });
    }
    const sj = await sr.json() as { items?: { id: { videoId: string }; snippet?: { title: string; channelTitle: string; publishedAt: string; description: string; thumbnails?: { medium?: { url: string } } } }[] };
    const ids = (sj.items ?? []).map((x) => x.id.videoId).filter(Boolean);
    if (!ids.length) return Response.json({ live: true, items: [] });
    const v = new URL("https://www.googleapis.com/youtube/v3/videos");
    Object.entries({ part: "snippet,contentDetails,status", id: ids.join(","), key }).forEach(([k, val]) => v.searchParams.set(k, val));
    const vr = await fetch(v, { next: { revalidate: 3600 } });
    if (!vr.ok) {
      // The search worked but the details step was refused: still show what was found, with a plain note.
      const why = await vr.text().catch(() => ""); console.error("YouTube details failed", vr.status, why.slice(0, 500));
      const items: Found[] = (sj.items ?? []).filter((x) => x.snippet).map((x) => {
        const sn = x.snippet!, title = decode(sn.title);
        return { id: `yt-${x.id.videoId}`, title, speakers: person ? [person] : [sn.channelTitle], channel: sn.channelTitle, mins: 0, date: sn.publishedAt.slice(0, 10),
          embeddable: true, captions: false, pillar: guessPillar(`${title} ${topic} ${sn.description}`), topics: topic ? [topic] : [],
          about: decode(sn.description).slice(0, 200), thumb: sn.thumbnails?.medium?.url, url: `https://www.youtube.com/watch?v=${x.id.videoId}` };
      });
      const note = /quota/i.test(why) ? "YouTube’s daily allowance has run out, so lengths and captions can’t be checked until it resets (about 8am UK time). The lectures it found are shown below, unchecked."
        : `YouTube wouldn’t give the video details (${reasonOf(vr.status, why)}). The lectures it found are shown below, unchecked.`;
      return Response.json({ live: true, items, error: note, partial: true });
    }
    const vj = await vr.json() as { items?: { id: string; snippet: { title: string; channelTitle: string; publishedAt: string; description: string; thumbnails?: { medium?: { url: string } } }; contentDetails: { duration: string; caption: string }; status: { embeddable: boolean } }[] };
    const items: Found[] = (vj.items ?? []).map((x) => {
      const title = decode(x.snippet.title);
      return {
        id: `yt-${x.id}`, title, speakers: person ? [person] : [x.snippet.channelTitle], channel: x.snippet.channelTitle,
        mins: minutes(x.contentDetails.duration), date: x.snippet.publishedAt.slice(0, 10),
        embeddable: x.status.embeddable, captions: x.contentDetails.caption === "true",
        pillar: guessPillar(`${title} ${topic} ${x.snippet.description.slice(0, 300)}`), topics: topic ? [topic] : [],
        about: decode(x.snippet.description.split("\n")[0] ?? "").slice(0, 200),
        thumb: x.snippet.thumbnails?.medium?.url, url: `https://www.youtube.com/watch?v=${x.id}`,
      };
    });
    return Response.json({ live: true, items });
  } catch (e) {
    console.error("YouTube unreachable", e);
    return Response.json({ live: true, error: `YouTube couldn’t be reached (${e instanceof Error ? e.message.slice(0, 120) : "unknown"}).` });
  }
}

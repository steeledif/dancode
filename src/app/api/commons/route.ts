// Wikimedia Commons video search for the lecture finder (owner, 4 Dec 2026). No key; every file has a licence.
import type { Found } from "@/lib/lecture-samples";
import { UA, guessPillar, licenceOf, plain } from "@/lib/server/finder";

export const dynamic = "force-dynamic";
const BASE = process.env.COMMONS_BASE ?? "https://commons.wikimedia.org";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const person = (u.searchParams.get("person") ?? "").replace(/["]/g, " ").trim().slice(0, 80);
  const topic = (u.searchParams.get("topic") ?? "").replace(/["]/g, " ").trim().slice(0, 80);
  if (!person && !topic) return Response.json({ items: [] });
  try {
    const s = new URL(`${BASE}/w/api.php`);
    Object.entries({ action: "query", format: "json", generator: "search", gsrsearch: `filetype:video ${topic} ${person}`.trim(), gsrnamespace: "6", gsrlimit: "30",
      prop: "imageinfo", iiprop: "url|size|mime|extmetadata|timestamp", iiurlwidth: "480" }).forEach(([k, v]) => s.searchParams.set(k, v));
    const r = await fetch(s, { headers: UA, next: { revalidate: 3600 } });
    if (!r.ok) return Response.json({ error: "Wikimedia Commons didn’t answer. Try again in a moment." });
    const j = await r.json() as { query?: { pages?: Record<string, { title: string; index?: number; imageinfo?: { url: string; thumburl?: string; descriptionurl?: string; duration?: number; mime?: string; timestamp?: string; extmetadata?: Record<string, { value?: string }> }[] }> } };
    const pages = Object.values(j.query?.pages ?? {}).sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
    const items: Found[] = pages.filter((p) => p.imageinfo?.[0]?.url).map((p) => {
      const ii = p.imageinfo![0], m = ii.extmetadata ?? {};
      const title = (m.ObjectName?.value ? plain(m.ObjectName.value) : p.title.replace(/^File:/, "").replace(/\.[a-z0-9]+$/i, "").replace(/_/g, " ")).slice(0, 140);
      const artist = plain(m.Artist?.value ?? "") || "Wikimedia Commons";
      const desc = plain(m.ImageDescription?.value ?? "").slice(0, 220);
      const lic = licenceOf(m.LicenseShortName?.value ?? m.License?.value);
      return {
        id: `wc-${p.title.replace(/^File:/, "")}`, title, speakers: person ? [person] : [artist.slice(0, 60)], channel: "Wikimedia Commons",
        mins: Math.round((ii.duration ?? 0) / 60), date: (plain(m.DateTimeOriginal?.value ?? "") || ii.timestamp || "").slice(0, 10) || "1900-01-01",
        embeddable: true, captions: false, pillar: guessPillar(`${title} ${topic} ${desc}`), topics: topic ? [topic] : [], about: desc,
        thumb: ii.thumburl, url: ii.descriptionurl, source: "commons", licence: lic.licence, free: lic.free, file: ii.url,
      };
    });
    return Response.json({ items });
  } catch {
    return Response.json({ error: "Wikimedia Commons couldn’t be reached. Try again in a moment." });
  }
}

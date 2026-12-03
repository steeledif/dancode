// Internet Archive search for the lecture finder (owner, 4 Dec 2026). No key needed.
// ?person=&topic=&free=1 searches films and talks; ?id=<identifier> finds a playable mp4 in that item.
import type { Found } from "@/lib/lecture-samples";
import { UA, guessPillar, licenceOf, minutesOf, plain } from "@/lib/server/finder";

export const dynamic = "force-dynamic";
const BASE = process.env.ARCHIVE_BASE ?? "https://archive.org";
const clean = (s: string) => s.replace(/[():"\\[\]{}^~*?]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);

export async function GET(req: Request) {
  const u = new URL(req.url);
  const id = u.searchParams.get("id");
  try {
    if (id) {
      if (!/^[\w.-]{1,100}$/.test(id)) return Response.json({ error: "Not an archive item." });
      const r = await fetch(`${BASE}/metadata/${encodeURIComponent(id)}`, { headers: UA, next: { revalidate: 86400 } });
      const j = await r.json() as { files?: { name: string; format?: string; length?: string; size?: string }[] };
      const mp4 = (j.files ?? []).filter((f) => /\.mp4$/i.test(f.name)).sort((a, b) => Number(b.size ?? 0) - Number(a.size ?? 0));
      const pick = mp4.find((f) => /h\.264|mpeg4/i.test(f.format ?? "")) ?? mp4[0];
      if (!pick) return Response.json({ error: "This item has no video file we can play." });
      return Response.json({ file: `${BASE}/download/${encodeURIComponent(id)}/${pick.name.split("/").map(encodeURIComponent).join("/")}`, mins: minutesOf(pick.length) });
    }
    const person = clean(u.searchParams.get("person") ?? ""), topic = clean(u.searchParams.get("topic") ?? "");
    if (!person && !topic) return Response.json({ items: [] });
    const free = u.searchParams.get("free") !== "0";
    const q = [topic && `(${topic})`, person && `(creator:(${person}) OR ${person})`, "mediatype:movies",
      free ? "(licenseurl:*creativecommons* OR licenseurl:*publicdomain*)" : ""].filter(Boolean).join(" AND ");
    const s = new URL(`${BASE}/advancedsearch.php`);
    s.searchParams.set("q", q);
    for (const f of ["identifier", "title", "creator", "date", "licenseurl", "description", "runtime", "length"]) s.searchParams.append("fl[]", f);
    s.searchParams.set("rows", "30"); s.searchParams.set("output", "json"); s.searchParams.set("sort[]", "downloads desc");
    const r = await fetch(s, { headers: UA, next: { revalidate: 3600 } });
    if (!r.ok) return Response.json({ error: "The Internet Archive didn’t answer. Try again in a moment." });
    const j = await r.json() as { response?: { docs?: Record<string, unknown>[] } };
    const items: Found[] = (j.response?.docs ?? []).map((d) => {
      const ident = String(d.identifier), title = plain(String(Array.isArray(d.title) ? d.title[0] : d.title ?? ident));
      const creator = plain(String(Array.isArray(d.creator) ? d.creator[0] : d.creator ?? "Internet Archive"));
      const desc = plain(String(Array.isArray(d.description) ? d.description[0] : d.description ?? "")).slice(0, 220);
      const lic = licenceOf(String(d.licenseurl ?? ""));
      return {
        id: `ia-${ident}`, title, speakers: person ? [person] : [creator], channel: creator, mins: minutesOf(d.runtime ?? d.length),
        date: String(d.date ?? "").slice(0, 10) || "1900-01-01", embeddable: true, captions: false,
        pillar: guessPillar(`${title} ${topic} ${desc}`), topics: topic ? [topic] : [], about: desc,
        thumb: `${BASE}/services/img/${encodeURIComponent(ident)}`, url: `https://archive.org/details/${encodeURIComponent(ident)}`,
        source: "archive", licence: lic.licence, free: lic.free,
      };
    });
    return Response.json({ items });
  } catch {
    return Response.json({ error: "The Internet Archive couldn’t be reached. Try again in a moment." });
  }
}

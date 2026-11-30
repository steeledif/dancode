// Outbound RSS feed (docs/ARCHITECTURE.md §22 step 7): this issue's works and published classes.
// Plain and calm: titles, a one-line summary and a link. Nothing personal; no members' notes.
import { CLASSES, RUNNING, pillarOf, worksOfEditorial } from "@/lib/content";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const day = (iso: string) => new Date(iso + (iso.length === 10 ? "T09:00:00Z" : "")).toUTCString();

export function GET(req: Request) {
  const origin = new URL(req.url).origin;
  const items = [
    ...worksOfEditorial(RUNNING).map((w) => ({
      title: w.title, link: `${origin}/work/${w.id}`, date: RUNNING.start,
      text: `${pillarOf(w.pillar).name} · ${w.by}. ${w.mechanism}`, cat: `Issue ${RUNNING.issue}: ${RUNNING.title}`,
    })),
    ...CLASSES.filter((c) => !c.comingSoon).map((c) => ({
      title: c.title, link: `${origin}/class/${c.id}`, date: c.date,
      text: `${pillarOf(c.pillar).name} · ${c.by}. ${c.mechanism}`, cat: "Classes",
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>Best in Class · A civil medium</title>
<link>${origin}/</link>
<atom:link href="${origin}/feed.xml" rel="self" type="application/rss+xml" />
<description>New works from this issue's editorial and new classes. Effort over attention.</description>
<language>en-gb</language>
${items.map((i) => `<item>
<title>${esc(i.title)}</title>
<link>${esc(i.link)}</link>
<guid isPermaLink="true">${esc(i.link)}</guid>
<pubDate>${day(i.date)}</pubDate>
<category>${esc(i.cat)}</category>
<description>${esc(i.text)}</description>
</item>`).join("\n")}
</channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}

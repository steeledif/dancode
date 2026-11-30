// Turns a work or a class into one shape for its page, with previous/next by how you arrived
// (docs/ARCHITECTURE.md §9.5): along the topic, down the pillar, or through the series.
import {
  CLASSES, EDITORIALS, WORKS, classTopicOf, editorialOf, memberOf, pillarOf, seriesOf, worksOfEditorial,
  type ClassItem, type ClassTopic, type Evidence, type Frontier, type Passage, type PillarId, type Work,
} from "./content";

export type Step = { href: string; title: string } | null;
export type Item = {
  id: string; kind: "work" | "class"; pillar: PillarId; tag?: string; title: string;
  byline: string; ev: Evidence; kindLabel: string; mechanism: string; body: string[]; prompt: string;
  pairing?: { id: string; kind: string; note: string; title: string; by: string; pillar: PillarId };
  frontier?: Frontier; provenance: string; video?: { mins: number; doorway: [number, number] };
  reading?: string; transcript: Passage[]; transcriptKind: "full" | "key";
  credit?: { channel: string; platform: string }; creditHref?: string; context: string;
  /** The member who made it, linked to their page. */ author?: { name: string; href: string };
  nav: { label: string; prev: Step; next: Step; back: { href: string; label: string } };
};

const step = (list: { id: string; title: string }[], i: number, base: string, via: string): Step =>
  i >= 0 && i < list.length ? { href: `/${base}/${list[i].id}?via=${via}`, title: list[i].title } : null;

export function workItem(id: string, via: string): Item | null {
  const w: Work | undefined = WORKS[id];
  if (!w) return null;
  const e = editorialOf(w.topicId);
  let list: Work[], label: string;
  if (via === "pillar") {
    list = EDITORIALS.filter((x) => x.status !== "planned").sort((a, b) => b.start.localeCompare(a.start))
      .flatMap((x) => worksOfEditorial(x).filter((y) => y.pillar === w.pillar));
    label = `Down the pillar · ${pillarOf(w.pillar).name}`;
  } else {
    list = worksOfEditorial(e);
    const n = list.findIndex((x) => x.id === id) + 1;
    label = e.status === "running" ? `This issue · ${n} of ${list.length}` : `Synthesis Path · sitting ${n} of ${list.length}`;
  }
  const i = list.findIndex((x) => x.id === id);
  const p = w.pairing && WORKS[w.pairing.id];
  return {
    id, kind: "work", pillar: w.pillar, tag: w.tag, title: w.title,
    byline: [w.by, w.year, w.form, w.video ? `${w.video.mins} min` : w.length].filter(Boolean).join(" · "),
    ev: w.ev, kindLabel: w.kindLabel, mechanism: w.mechanism, body: w.body, prompt: w.prompt,
    pairing: w.pairing && p ? { ...w.pairing, title: p.title, by: p.by, pillar: p.pillar } : undefined,
    frontier: w.frontier, provenance: w.provenance, video: w.video,
    reading: !w.video && !w.frontier ? w.length : undefined,
    transcript: w.transcript ?? [], transcriptKind: "key",
    context: `${e.status === "running" ? "This issue" : `Issue ${e.issue}`} · ${e.title}`,
    nav: { label, prev: step(list, i - 1, "work", via), next: step(list, i + 1, "work", via), back: { href: via === "pillar" ? "/library" : e.status === "running" ? "/" : "/library", label: via === "pillar" || e.status !== "running" ? "The Living Library" : "This Issue’s Editorial" } },
  };
}

type Extra = { classes: ClassItem[]; topics: ClassTopic[]; series: { id: string; title: string; fellow: string }[]; fellowName?: string };

export function classItem(id: string, extra?: Extra): Item | null {
  const all = extra?.classes ?? CLASSES;
  const c: ClassItem | undefined = all.find((x) => x.id === id && !x.comingSoon);
  if (!c) return null;
  const topic = extra?.topics.find((t) => t.id === c.topicId) ?? classTopicOf(c.topicId);
  const series = extra?.series.find((s) => s.id === c.seriesId) ?? seriesOf(c.seriesId);
  const list = all.filter((x) => x.topicId === c.topicId && !x.comingSoon).sort((a, b) => a.date.localeCompare(b.date));
  const i = list.findIndex((x) => x.id === id);
  const fellow = series && (memberOf(series.fellow) ?? (extra?.fellowName ? { name: extra.fellowName } : undefined));
  return {
    id, kind: "class", pillar: c.pillar, tag: c.tag, title: c.title,
    byline: [c.by, c.role, `${c.mins} min`].join(" · "), ev: c.ev,
    kindLabel: c.credit ? "Imported lecture" : "Class", mechanism: c.mechanism, body: c.body, prompt: c.prompt,
    provenance: c.credit ? "Imported lecture, chosen by the editor. Shown through its owner’s official player; key passages summarised in our own words." : `A class by ${fellow?.name ?? c.by}, Fellow. Reviewed by the editor before publishing.`,
    video: { mins: c.mins, doorway: c.doorway ?? [0, 180] }, transcript: c.transcript, transcriptKind: c.transcriptKind, credit: c.credit,
    creditHref: c.body.map((x) => x.match(/https?:\/\/\S+/)?.[0]).find(Boolean),
    author: series && memberOf(series.fellow) ? { name: memberOf(series.fellow)!.name, href: `/members/${series.fellow}?class=${c.id}` } : undefined,
    context: series ? `Series · ${series.title}` : `Classes · ${topic?.title ?? ""}`,
    nav: { label: series ? `In this series · ${i + 1} of ${list.length}` : `In this collection · ${i + 1} of ${list.length}`,
      prev: step(list, i - 1, "class", "series"), next: step(list, i + 1, "class", "series"), back: { href: "/classroom?tab=classes", label: "Classes" } },
  };
}

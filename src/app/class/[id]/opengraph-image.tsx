import { OG_SIZE, card } from "@/lib/og/card";
import { CLASSES, pillarOf } from "@/lib/content";
export const runtime = "edge";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A class on Best in Class";
export default async function Image({ params }: { params: { id: string } | Promise<{ id: string }> }) {
  const { id } = await params;
  const c = CLASSES.find((x) => x.id === id);
  if (!c) return card({ title: "A class", kicker: "The Classroom" });
  return card({ title: c.title, by: c.by, pillar: c.pillar, kicker: `${pillarOf(c.pillar).name} · Class` });
}

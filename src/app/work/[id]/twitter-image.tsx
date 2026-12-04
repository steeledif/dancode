import { OG_SIZE, card } from "@/lib/og/card";
import { WORKS, pillarOf } from "@/lib/content";
export const runtime = "edge";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A work on Best in Class";
export default async function Image({ params }: { params: { id: string } | Promise<{ id: string }> }) {
  const { id } = await params;
  const w = WORKS[id];
  if (!w) return card({ title: "Best in Class" });
  return card({ title: w.title, by: w.by, pillar: w.pillar, kicker: pillarOf(w.pillar).name });
}

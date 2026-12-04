import { OG_SIZE, card } from "@/lib/og/card";
export const runtime = "edge";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Best in Class, a civil medium";
export default function Image() { return card({ title: "A living library and thinking studio", kicker: "A civil medium", by: "Effort over attention." }); }

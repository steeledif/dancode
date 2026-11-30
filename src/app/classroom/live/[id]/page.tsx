import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LiveRoom from "./LiveRoom";
import { LIVE_FELLOW, LIVE_NOW } from "@/lib/content";

type Props = { params: Promise<{ id: string }> };
const titleOf = (id: string) => (id === "editorial" ? LIVE_NOW.title : LIVE_FELLOW.find((c) => c.id === id)?.title);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: titleOf(id) ?? "Live class" };
}
export function generateStaticParams() {
  return [{ id: "editorial" }, ...LIVE_FELLOW.map((c) => ({ id: c.id }))];
}

export default async function LivePage({ params }: Props) {
  const { id } = await params;
  if (!titleOf(id)) notFound();
  return <LiveRoom id={id} />;
}

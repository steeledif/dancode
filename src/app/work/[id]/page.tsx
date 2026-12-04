import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ItemView from "@/components/ItemView";
import { WORKS } from "@/lib/content";
import { workItem } from "@/lib/items";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ via?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const w = WORKS[id];
  if (!w) return { title: "Not found" };
  const description = `${w.by}. ${w.mechanism}`.slice(0, 200);
  return { title: w.title, description, openGraph: { title: w.title, description, type: "article" }, twitter: { title: w.title, description } };
}

export default async function WorkPage({ params, searchParams }: Props) {
  const [{ id }, { via }] = await Promise.all([params, searchParams]);
  const item = workItem(id, via === "pillar" ? "pillar" : "topic");
  if (!item) notFound();
  return <ItemView key={id + (via ?? "")} item={item} />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ItemView from "@/components/ItemView";
import { WORKS } from "@/lib/content";
import { workItem } from "@/lib/items";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ via?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: WORKS[id]?.title ?? "Not found" };
}

export default async function WorkPage({ params, searchParams }: Props) {
  const [{ id }, { via }] = await Promise.all([params, searchParams]);
  const item = workItem(id, via === "pillar" ? "pillar" : "topic");
  if (!item) notFound();
  return <ItemView key={id + (via ?? "")} item={item} />;
}

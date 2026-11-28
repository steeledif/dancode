import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ItemView from "@/components/ItemView";
import { CLASSES } from "@/lib/content";
import { classItem } from "@/lib/items";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: CLASSES.find((c) => c.id === id)?.title ?? "Not found" };
}

export default async function ClassPage({ params }: Props) {
  const { id } = await params;
  const item = classItem(id);
  if (!item) notFound();
  return <ItemView key={id} item={item} />;
}

import type { Metadata } from "next";
import StoredClass from "@/components/StoredClass";
import ItemView from "@/components/ItemView";
import { CLASSES } from "@/lib/content";
import { classItem } from "@/lib/items";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const c = CLASSES.find((x) => x.id === id);
  if (!c) return { title: "Class" };
  const description = `${c.by}. ${c.mechanism}`.slice(0, 200);
  return { title: c.title, description, openGraph: { title: c.title, description }, twitter: { title: c.title, description } };
}

export default async function ClassPage({ params }: Props) {
  const { id } = await params;
  const item = classItem(id);
  if (!item) return <StoredClass id={id} />;
  return <ItemView key={id} item={item} />;
}

import type { Metadata } from "next";
import { EventPage } from "@/components/Events";

type Props = { params: Promise<{ id: string }> };
export const metadata: Metadata = { title: "Event", robots: { index: false } };
export default async function OneEvent({ params }: Props) {
  const { id } = await params;
  return <main className="mx-auto max-w-[1100px] px-4 pb-24 pt-10 sm:px-8"><EventPage id={id} /></main>;
}

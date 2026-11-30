import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LetterThread } from "@/components/Letters";
import { MEMBERS } from "@/lib/content";

type Props = { params: Promise<{ member: string }> };
export function generateStaticParams() { return MEMBERS.map((m) => ({ member: m.id })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { member } = await params;
  return { title: `Letters with ${MEMBERS.find((m) => m.id === member)?.name ?? "a member"}` };
}
export default async function ThreadPage({ params }: Props) {
  const { member } = await params;
  if (!MEMBERS.some((m) => m.id === member)) notFound();
  return <main className="mx-auto max-w-[820px] px-4 pb-24 pt-12 sm:px-8"><LetterThread memberId={member} /></main>;
}

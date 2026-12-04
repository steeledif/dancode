import type { Metadata } from "next";
import { ClubSpace } from "@/components/Clubs";

type Props = { params: Promise<{ id: string }> };
export const metadata: Metadata = { title: "Book club" };
export default async function ClubPage({ params }: Props) {
  const { id } = await params;
  return <main className="mx-auto max-w-[1000px] px-4 pb-24 pt-10 sm:px-8"><ClubSpace id={id} /></main>;
}

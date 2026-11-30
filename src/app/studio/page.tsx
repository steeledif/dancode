import type { Metadata } from "next";
import StudioView from "./StudioView";

export const metadata: Metadata = { title: "My Studio" };

/** /studio?note=<id> opens My Studio straight onto that note (each note has its own address). */
export default async function StudioPage({ searchParams }: { searchParams: Promise<{ note?: string }> }) {
  const { note } = await searchParams;
  return <StudioView note={note} />;
}

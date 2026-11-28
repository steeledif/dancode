import type { Metadata } from "next";
import CommonsView from "./CommonsView";

export const metadata: Metadata = { title: "The Commons" };

export default async function CommonsPage({ searchParams }: { searchParams: Promise<{ note?: string }> }) {
  const { note } = await searchParams;
  return <CommonsView start={note} />;
}

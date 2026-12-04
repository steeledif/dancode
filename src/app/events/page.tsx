import type { Metadata } from "next";
import { EventsHome } from "@/components/Events";

export const metadata: Metadata = { title: "Events", robots: { index: false } };
export default function EventsPage() {
  return <main className="mx-auto max-w-[1100px] px-4 pb-24 pt-12 sm:px-8"><EventsHome /></main>;
}

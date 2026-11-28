import type { Metadata } from "next";
import BenchView from "./BenchView";

export const metadata: Metadata = { title: "Curator’s Bench", robots: { index: false, follow: false } };

export default function BenchPage() {
  return <BenchView />;
}

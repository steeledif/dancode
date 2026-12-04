import type { Metadata } from "next";
import BenchLab from "@/components/lab/BenchLab";

export const metadata: Metadata = { title: "Frame Lab tools · Curator’s Bench", robots: { index: false, follow: false } };

export default function BenchLabPage() {
  return <BenchLab />;
}

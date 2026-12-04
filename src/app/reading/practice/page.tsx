import type { Metadata } from "next";
import PracticeView from "./PracticeView";

export const metadata: Metadata = { title: "Reading practice", description: "Read a passage, write your reading first, then compare it with the standard. A skill you can learn and grow, privately." };

export default function PracticePage() {
  return <PracticeView />;
}

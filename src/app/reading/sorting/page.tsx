import type { Metadata } from "next";
import { OpenPractice } from "@/components/lab/SortingRoom";

export const metadata: Metadata = { title: "Practise sorting", description: "Sort clips against the gold set and see the answer and the reason after each one. Open to every member." };

export default function PractiseSortingPage() {
  return <main><OpenPractice /></main>;
}

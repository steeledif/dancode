import type { Metadata } from "next";
import HomeTabs from "@/components/HomeTabs";
import LibraryView from "./LibraryView";

export const metadata: Metadata = { title: "The Living Library" };

export default function LibraryPage() {
  return (
    <>
      <HomeTabs active="library" />
      <LibraryView />
    </>
  );
}

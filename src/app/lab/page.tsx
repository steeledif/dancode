import type { Metadata } from "next";
import LabApp from "@/components/lab/LabApp";
import { whoIsHere } from "@/lib/lab-gate";

export const metadata: Metadata = { title: "The Frame Lab", description: "Sort short clips and help decide the kinds of thing CM will use. For members aged 18 or over." };

export default async function FrameLabPage({ searchParams }: { searchParams: Promise<{ as?: string }> }) {
  const [who, q] = await Promise.all([whoIsHere(), searchParams]);
  const preview = !who.accounts ? q.as : undefined;
  const gate = preview === "signed-out" || (who.accounts && !who.signedIn) ? "signed-out"
    : preview === "under-18" || (who.signedIn && !who.adult) ? "under-18" : undefined;
  return <main><LabApp gate={gate} closed={preview === "closed"} /></main>;
}

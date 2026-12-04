import type { Metadata } from "next";
import SortingRoom from "@/components/lab/SortingRoom";
import { whoIsHere } from "@/lib/lab-gate";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "The Sorting Room", description: "Where CM's moderators learn the standard, practise, qualify and stay checked. By invitation, 18 or over." };

export default async function SortingRoomPage({ searchParams }: { searchParams: Promise<{ as?: string }> }) {
  const [who, q] = await Promise.all([whoIsHere(), searchParams]);
  if (who.accounts && !who.signedIn) redirect("/account?next=/sorting-room");
  const notInvited = (!who.accounts && q.as === "not-invited") || (who.accounts && (!who.adult || !who.invited));
  return <main><SortingRoom gate={notInvited ? "not-invited" : undefined} /></main>;
}

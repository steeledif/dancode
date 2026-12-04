import type { Metadata } from "next";
import { PageTitle } from "@/components/ui";
import { ClubsHome } from "@/components/Clubs";

export const metadata: Metadata = { title: "Book clubs", description: "Read together, at the pace of the work. The Editorial Book Club, and clubs members start." };

export default function ClubsPage() {
  return (
    <main className="mx-auto max-w-[1100px] px-4 pb-24 pt-12 sm:px-8">
      <PageTitle kicker="Reading together" title="Book clubs">Read an issue, a series or a handful of works with other people, one session at a time. Write first, then see. No likes, no counts, no chat.</PageTitle>
      <ClubsHome />
    </main>
  );
}

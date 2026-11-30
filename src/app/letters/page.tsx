import type { Metadata } from "next";
import { PageTitle } from "@/components/ui";
import { LettersList } from "@/components/Letters";

export const metadata: Metadata = { title: "Letters" };

export default function LettersPage() {
  return (
    <main className="mx-auto max-w-[820px] px-4 pb-24 pt-12 sm:px-8">
      <PageTitle kicker="Private · between two people" title="Letters">
        Slow correspondence with other members. No chat, no read receipts and no counts: write when you have something to say.
      </PageTitle>
      <LettersList />
    </main>
  );
}

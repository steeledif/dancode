import type { Metadata } from "next";
import Link from "next/link";
import { Kicker } from "@/components/ui";
import SortingRoom from "@/components/lab/SortingRoom";

export const metadata: Metadata = { title: "The Sorting Room", description: "Where CM's moderators learn the standard, practise, qualify and stay checked. By invitation, 18 or over." };

export default function SortingRoomPage() {
  return (
    <main className="mx-auto max-w-[1040px] px-4 py-10 sm:px-8 sm:py-14">
      <header className="mb-8 max-w-2xl">
        <Kicker>Interpretation School · Part 2</Kicker>
        <h1 className="mt-2 font-serif text-[36px] leading-tight text-ink sm:text-[44px]">The Sorting Room</h1>
        <p className="mt-3 text-[17px] text-ink2">CM&apos;s promise is <em>we sort everything</em>. The sorters are its moderators, and this is where they train: learn each frame, practise with feedback, qualify on clips you haven&apos;t seen, and keep the case book of hard rulings.</p>
        <p className="mt-3 text-[14px] text-muted">By invitation, for members aged 18 or over. It starts after <Link href="/lab" className="underline">the Frame Lab</Link> has settled the frames.</p>
      </header>
      <SortingRoom />
    </main>
  );
}

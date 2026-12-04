import type { Metadata } from "next";
import Link from "next/link";
import { Kicker } from "@/components/ui";
import LabApp from "@/components/lab/LabApp";

export const metadata: Metadata = { title: "The Frame Lab", description: "Sort short clips and help decide the labels CM will use. For members aged 18 or over." };

export default function FrameLabPage() {
  return (
    <main className="mx-auto max-w-[1040px] px-4 py-10 sm:px-8 sm:py-14">
      <header className="mb-8 max-w-2xl">
        <Kicker>Interpretation School · Part 1</Kicker>
        <h1 className="mt-2 font-serif text-[36px] leading-tight text-ink sm:text-[44px]">The Frame Lab</h1>
        <p className="mt-3 text-[17px] text-ink2">CM will label every post with a frame: Play, Story, Satire, Opinion, Persuasion, Advert, Instruction or Fact. Those frames are a draft. Here, you sort short clips, so the final frames come from how people really tell things apart, not only from us.</p>
        <p className="mt-3 text-[14px] text-muted">For members aged 18 or over. Next: <Link href="/sorting-room" className="underline">the Sorting Room</Link>, where moderators learn the standard.</p>
      </header>
      <LabApp />
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Become a curator" };

// Curators (owner, 30 Nov 2026): volunteer Classmates and Fellows who look after one or two pillars.
// Curators recommend; the editor decides. Applications open once there is an address to send them to.
const JOBS: [string, string][] = [
  ["Review Fellows’ classes", "before they are published: is it clear, honest and well sourced?"],
  ["Look at reported notes", "in The Commons, and recommend what is kept or hidden."],
  ["Suggest works", "for future editorials, and check their sources and evidence levels."],
  ["Choose notes", "for the Community Margin."],
  ["Tidy tags and topics", "in their pillar, so things stay easy to find."],
];

const H = ({ children }: { children: React.ReactNode }) => <h2 className="mb-3 mt-10 border-b border-ink pb-2.5 font-serif text-2xl font-normal">{children}</h2>;

export default function CuratorsPage() {
  return (
    <main className="mx-auto max-w-[760px] px-4 pb-24 pt-12 sm:px-8">
      <PageTitle kicker="Help keep the standard" title="Become a curator">
        Best in Class is chosen and checked by people, not by popularity. As the library grows, the editor needs help. Curators are members who look after one or two pillars they know well, so that what reaches others here is worth their time.
      </PageTitle>

      <H>What curators do</H>
      <ul className="flex flex-col gap-2.5 font-serif text-[18px] leading-relaxed text-ink2">
        {JOBS.map(([b, t]) => <li key={b} className="border-b border-line pb-2.5"><strong className="font-medium text-ink">{b}</strong> {t}</li>)}
      </ul>
      <p className="mt-4 font-serif text-[18px] text-ink">Curators recommend; the editor decides. Nothing goes live on a curator’s word alone.</p>

      <H>Who can apply</H>
      <ul className="list-disc space-y-2 pl-5 font-serif text-[18px] leading-relaxed text-ink2">
        <li>Classmates and Fellows. Like everything here, it is earned by doing the work first.</li>
        <li>You choose one or two pillars you know well, through study, work or long experience.</li>
        <li>The editor reads every application and approves every curator.</li>
      </ul>

      <H>What it asks and what it gives</H>
      <ul className="space-y-2.5 font-serif text-[18px] leading-relaxed text-ink2">
        <li><strong className="font-medium text-ink">Volunteer, for now.</strong> Curating is unpaid while the site is young. As patronage grows, we hope to offer something back.</li>
        <li><strong className="font-medium text-ink">A few hours a month,</strong> at your own pace. There are no targets, and you can step down at any time.</li>
        <li><strong className="font-medium text-ink">Recognition:</strong> a Curator mark on your member page, and your name beside the works and notes you helped choose.</li>
      </ul>

      <H>Apply</H>
      <p className="mb-5 font-serif text-[18px] leading-relaxed text-ink2">Tell us which pillars you would look after, why, and something you have written here that you are proud of.</p>
      <button type="button" disabled className="min-h-11 cursor-not-allowed border border-line bg-sheet px-5 text-sm font-medium text-muted">Applications open soon</button>

      <p className="mt-12 border-t border-line pt-5 text-sm text-muted">
        Curating is a role of service, not reach. It sits beside the growth journey, not on it. <Link href="/standard" className="text-green underline underline-offset-4">See our Civil Standards →</Link>
      </p>
    </main>
  );
}

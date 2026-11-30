import type { Metadata } from "next";
import { PageTitle } from "@/components/ui";
import { FilmSpot } from "@/components/Embed";

export const metadata: Metadata = { title: "Become a patron" };

export default function PatronPage() {
  return (
    <main className="mx-auto max-w-[760px] px-4 pb-24 pt-12 sm:px-8">
      <PageTitle kicker="Funding" title="Become a patron">
        Best in Class is free, for everyone, for good. It is kept going by patrons who give because they believe in what it does.
      </PageTitle>
      <FilmSpot title="Why Best in Class exists" note="a short film, coming" className="mb-10" />
      <div className="flex flex-col gap-5 font-serif text-[18px] leading-relaxed text-ink2">
        <p>Patrons stay nameless. We show no names, logos, amounts or totals anywhere on the site.</p>
        <h2 className="mt-4 font-sans text-sm font-semibold uppercase tracking-[0.12em] text-ink">Our gift policy</h2>
        <ul className="flex list-disc flex-col gap-2 pl-6">
          <li>A gift comes with no say over what we publish.</li>
          <li>There is no advertising, and there never will be.</li>
          <li>We never share anything about our members.</li>
          <li>We decline gifts that could bring influence over health or science content.</li>
        </ul>
        <p className="mt-4 text-[15px] text-muted">Giving opens soon. (Payments through Stripe; the giver chooses the amount, once or monthly.)</p>
      </div>
    </main>
  );
}

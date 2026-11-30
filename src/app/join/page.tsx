import type { Metadata } from "next";
import Link from "next/link";
import { FilmSpot } from "@/components/Embed";
import { Kicker, SectionBar, btn } from "@/components/ui";
import { CLASSMATE, PILLARS } from "@/lib/content";

export const metadata: Metadata = { title: "Join" };

// The growth journey (docs/ARCHITECTURE.md §10). Each stop takes a pillar colour as a small hint.
const TIERS = [
  {
    n: 1, name: "Joiner", colour: PILLARS[0].colour, tag: "Where everyone begins",
    opens: ["Every editorial, class and live class", "Your private Commonplace Studio: write, poems, sketches, voice notes", "Your Mind Map, filling in as you write"],
    earned: "Join for free. You need to be 13 or over.",
  },
  {
    n: 2, name: "Classmate", colour: PILLARS[1].colour, tag: "When you’ve begun with yourself",
    opens: ["Share notes in The Commons", "Write letters to other members", "Your full Mind Map"],
    earned: `Write ${CLASSMATE.notes} notes across ${CLASSMATE.pillars} pillars, in ${CLASSMATE.formats} formats. It opens by itself.`,
  },
  {
    n: 3, name: "Fellow", colour: PILLARS[3].colour, tag: "For experts who also learn here",
    opens: ["Post classes in the Classroom, as a planned series", "Classroom tools inside your Studio"],
    earned: "A credentialed expert who has also written more than 15 notes across 5 pillars, in 3 formats. Approved by the editor.",
  },
  {
    n: 4, name: "Host", colour: PILLARS[4].colour, tag: "For Fellows who teach live",
    opens: ["Go live in the Classroom, as part of your series", "Your live classes kept in Classes afterwards"],
    earned: "A Fellow with at least 2 complete series. Approved by the editor.",
  },
];

export default function JoinPage() {
  return (
    <main className="mx-auto max-w-[1240px] px-4 pb-24 pt-12 sm:px-8">
      <div className="relative isolate mb-14">
        <div className="max-w-[720px]">
          <Kicker className="mb-3.5">Join Best in Class · free, for good</Kicker>
          <h1 className="mb-4 font-serif text-[clamp(40px,6vw,64px)] font-normal leading-[1.02] tracking-[-0.02em]">A path, not a feed.</h1>
          <p className="pretty font-serif text-[20px] leading-[1.5] text-ink2">
            Best in Class grows with you. You begin in private, reading and writing for yourself. Voice is earned through effort, one step at a time: sharing, teaching, then teaching live.
          </p>
          <p className="mt-5 border-l-2 border-green pl-4 font-serif text-[18px] italic leading-snug text-ink2">
            <span className="not-italic font-medium text-green">A civil medium.</span> Social media is built to keep you mindlessly scrolling: cultural stagnation. A civil medium is built to keep you engaged in thought and creation: cultural enrichment.
          </p>
        </div>
        <FilmSpot title="Welcome to Best in Class" note="a short film, coming" className="mt-8 max-w-[720px]" />
      </div>

      <section aria-labelledby="journey">
        <SectionBar colour={PILLARS[3].colour} />
        <h2 id="journey" className="kicker mb-6 border-b border-ink pb-2.5">The growth journey</h2>
        <ol className="grid gap-x-8 gap-y-10 md:grid-cols-2 xl:grid-cols-4">
          {TIERS.map((t) => (
            <li key={t.n} className="flex flex-col">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-serif text-lg text-white" style={{ background: t.colour }}>{t.n}</span>
                <span className="h-px flex-1 border-t border-dashed border-chip" aria-hidden="true" />
              </div>
              <div className="font-serif text-[30px] leading-tight">{t.name}</div>
              <div className="mb-4 font-serif italic text-muted">{t.tag}</div>
              <div className="kicker mb-2" style={{ color: t.colour }}>What opens up</div>
              <ul className="mb-5 flex flex-col gap-1.5 text-[15px] text-ink2">
                {t.opens.map((o) => <li key={o} className="flex gap-2"><span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: t.colour }} />{o}</li>)}
              </ul>
              <div className="kicker mb-2">How it’s earned</div>
              <p className="pretty text-[15px] text-ink2">{t.earned}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-ink2">Curators, Classmates and Fellows who look after a pillar, help the editor keep the standard. <Link href="/curators" className="text-green underline underline-offset-4">Become a curator →</Link></p>
      </section>

      <section className="mt-16 grid gap-10 border-t border-ink pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <h2 className="mb-4 font-serif text-[30px] font-normal">What you won’t find here</h2>
          <ul className="flex flex-col gap-2 font-serif text-[18px] text-ink2">
            <li>No adverts, and no charge, ever.</li>
            <li>No likes, followers, streaks or points.</li>
            <li>No autoplay and no endless scroll.</li>
            <li>Nothing of yours is public unless you choose to share it.</li>
          </ul>
          <p className="mt-5 text-[13px] text-muted">Under 18? Everything is open to you, except letters, which stay switched off until you’re 18.</p>
        </div>
        <form className="flex flex-col gap-4 border border-line bg-sheet p-6 sm:p-8" aria-describedby="join-soon">
          <h2 className="font-serif text-[26px] font-normal">Create your account</h2>
          <fieldset disabled className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-[13px] font-medium">Your name
              <input className="min-h-11 border border-line bg-card px-3 text-[15px] font-normal" autoComplete="name" />
            </label>
            <label className="flex flex-col gap-1.5 text-[13px] font-medium">Email
              <input type="email" className="min-h-11 border border-line bg-card px-3 text-[15px] font-normal" autoComplete="email" />
            </label>
            <label className="flex flex-col gap-1.5 text-[13px] font-medium">Password
              <input type="password" className="min-h-11 border border-line bg-card px-3 text-[15px] font-normal" autoComplete="new-password" />
            </label>
            <label className="flex items-start gap-2.5 text-[13px] text-ink2">
              <input type="checkbox" className="mt-0.5 h-4 w-4" /> I’m 13 or over
            </label>
            <button type="submit" className={`${btn.primary} opacity-60`}>Sign-ups open soon</button>
          </fieldset>
          <p id="join-soon" className="text-[13px] text-muted">Accounts arrive in the next build. Until then, everything you write is kept in this browser. <Link href="/studio" className="text-green underline underline-offset-4">Try My Studio</Link></p>
        </form>
      </section>
    </main>
  );
}

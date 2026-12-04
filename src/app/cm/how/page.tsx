// How CM works (plan §1, §4, §10): the taglines, the rules, the eight shelves and what CM will never build.
import type { Metadata } from "next";
import Link from "next/link";
import { CM, SHELF } from "@/lib/cm-data";
import { FRAMES } from "@/lib/reading";

export const metadata: Metadata = { title: "How CM works" };

const RULES: [string, string][] = [
  ["Post anything legal.", "Any frame, any quality. Jokes, junk, rants, stories, findings. Nothing is silenced for being low-brow."],
  ["Label it.", "Say which of the eight frames you made it as, and who it’s for. Adverts, and anything you were paid for, say who paid. There is no “unlabelled”."],
  ["Own it.", "Posting means ticking: “I made this as ⟨frame⟩, and I take responsibility for how it travels.”"],
  ["The label stays on.", "It is pinned to the post the whole time it’s on screen, like a rating plate, never a warning you click past."],
  ["Readers say how they took it.", "One tap for the frame you took it as; the me test, the everyone test and the dose if you like. Private: only totals are ever shown, never who."],
  ["A label that lies is counterfeit.", "An advert labelled as a story, or persuasion labelled as fact. It’s the one thing that costs a creator standing, decided by the editor on a report, never by votes."],
  ["Removal is only for law and safety.", "Illegal or dangerous posts come down. Low value is never a reason."],
  ["Relabelling is allowed, and shown.", "If you change a label, the post says so."],
];

export default function How() {
  return (
    <main className="mx-auto max-w-[900px] px-4 pb-10 pt-10 sm:px-8">
      <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-[#606060]">How CM works</p>
      <h1 className="text-[clamp(38px,6vw,58px)] leading-[1.03] tracking-[-0.02em] font-black tracking-[-0.03em]">{CM.long}</h1>
      <div className="mt-5 grid gap-6 text-[18px] text-[#3f3f3f] sm:grid-cols-2">
        <p><strong className="font-medium text-ink">Value everything.</strong> Nothing is thrown away or silenced. A joke, a rant and a scientific finding all have a place, and the people who make them are trusted to say what they are.</p>
        <p><strong className="font-medium text-ink">We sort everything.</strong> Every post goes on its shelf, so you always know what kind of thing you’re taking in, and you choose how much of each kind you want.</p>
      </div>

      <section id="why" className="mt-12 scroll-mt-20">
        <h2 className="text-[30px] font-bold">Why labels, and why readers answer</h2>
        <p className="mt-3 text-[16px] text-[#3f3f3f]">Words land somewhere. A joke is meant to land in the moment; a fact is meant to land in your picture of the world. Trouble starts when something made as one is taken as another: a satire read as news, an advert read as a friend’s story, a battle rap read as a plan. We call that a <strong className="font-medium text-ink">context leak</strong>.</p>
        <p className="mt-3 text-[16px] text-[#3f3f3f]">On CM the maker says where they meant it to land, and readers say where it actually landed. The gap between the two is shown openly on every post. Over time, that shows which kinds of words leak, and how much, and gives every creator a simple record: how often were their posts taken as they labelled them?</p>
      </section>

      <section id="rules" className="mt-12 scroll-mt-20">
        <h2 className="text-[30px] font-bold">The rules</h2>
        <ol className="mt-4 flex flex-col gap-3">
          {RULES.map(([h, t], i) => (
            <li key={h} className="flex gap-4 border-b border-[#e5e5e5] pb-3"><span className="w-6 shrink-0 text-[22px] text-[#606060]">{i + 1}</span>
              <span><strong className="font-medium">{h}</strong> <span className="text-[#3f3f3f]">{t}</span></span></li>
          ))}
        </ol>
      </section>

      <section id="shelves" className="mt-12 scroll-mt-20">
        <h2 className="text-[30px] font-bold">The eight shelves</h2>
        <p className="mt-2 text-[15px] text-[#3f3f3f]">From where words land lightest to where they land hardest. The harder they land, the more care they need.</p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {FRAMES.map((f) => (
            <li key={f.id} id={`frame-${f.id}`} className="scroll-mt-24 border-t-4 bg-white p-4" style={{ borderColor: SHELF[f.id].colour }} data-testid={`cm-how-${f.id}`}>
              <h3 className="text-[22px] font-bold" style={{ color: SHELF[f.id].colour }}>{f.name}</h3>
              <p className="mt-1 text-[14px] text-[#3f3f3f]">{f.what}</p>
              <dl className="mt-2 grid gap-1 text-[13.5px]">
                <div><dt className="inline font-medium">Lands in: </dt><dd className="inline text-[#3f3f3f]">{f.lands}</dd></div>
                <div><dt className="inline font-medium">Take it as: </dt><dd className="inline text-[#3f3f3f]">{f.takeAs}</dd></div>
                <div><dt className="inline font-medium">Never: </dt><dd className="inline text-[#3f3f3f]">{f.never}</dd></div>
              </dl>
            </li>
          ))}
        </ul>
      </section>

      <section id="never" className="mt-12 scroll-mt-20">
        <h2 className="text-[30px] font-bold">What CM will never have</h2>
        <p className="mt-3 text-[16px] text-[#3f3f3f]">Likes, follower counts, view counts, “trending”, endless scrolling, notifications that call you back, recommendations by attention, or paid boosting. Sorting is by shelf and time, and that’s all. Your dose dial is yours to set.</p>
      </section>

      <section className="mt-12 rounded-xl border border-[#e5e5e5] bg-white p-5">
        <h2 className="text-[22px] font-bold">Learn to read anything</h2>
        <p className="mt-2 text-[15px] text-[#3f3f3f]">CM is the sister site of Best in Class, a free library and thinking studio. Its guide to reading and its reading practice teach the six steps behind CM’s questions.</p>
        <div className="mt-3 flex flex-wrap gap-4 text-[14px]"><Link href="/reading" className="underline underline-offset-4">How to read anything</Link><Link href="/reading/practice" className="underline underline-offset-4">Reading practice</Link></div>
      </section>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { EVIDENCE, type Evidence } from "@/lib/content";
import { FRAMES, GRADES, VALUE_ORDER } from "@/lib/reading";

export const metadata: Metadata = { title: "Civil Standards" };

// Civil Standards (owner, 30 Nov 2026): two parts behind one switch.
// Platform standards = how voice is earned (the owner's wording, kept as written). Editorial standards = how works are chosen and checked.
type Tab = "platform" | "editorial" | "words";

export default async function StandardPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const q = (await searchParams).tab;
  const tab: Tab = q === "editorial" || q === "words" ? q : "platform";
  return (
    <>
      <div className="border-b border-line">
        <div className="mx-auto flex max-w-[1240px] justify-center gap-4 px-4 sm:gap-6 sm:px-8" role="tablist" aria-label="Civil Standards">
          {([["platform", "Platform"], ["editorial", "Editorial"], ["words", "Stewardship of words"]] as const).map(([k, l]) => (
            <Link key={k} href={k === "platform" ? "/standard" : `/standard?tab=${k}`} data-testid={`standard-tab-${k}`} role="tab" aria-selected={tab === k} scroll={false}
              className={`border-b-2 px-1 pb-3.5 pt-4 font-serif text-[17px] sm:text-[19px] ${tab === k ? "border-green text-green" : "border-transparent text-muted hover:text-ink"}`}>{l}</Link>
          ))}
        </div>
      </div>
      <main className="mx-auto max-w-[760px] px-4 pb-24 pt-12 sm:px-8">
        {tab === "platform" ? <Platform /> : tab === "editorial" ? <Editorial /> : <Words />}
      </main>
    </>
  );
}

const P = ({ h, children }: { h: string; children: React.ReactNode }) => (
  <p><strong className="font-medium text-ink">{h}</strong> {children}</p>
);

function Platform() {
  return (
    <>
      <PageTitle kicker="Civil Standards" title="Why voice is earned">
        How people come to be heard here, and why reach follows effort and care.
      </PageTitle>
      <div className="flex flex-col gap-5 font-serif text-[18px] leading-relaxed text-ink2">
        <P h="A new kind of reach.">Until very recently, only a few people could speak to thousands at once. Now almost anyone can, overnight, with no training and no track record. That is a remarkable freedom, and it brings a responsibility we are still learning how to carry.</P>
        <P h="What travels furthest.">On most platforms, attention decides who is heard. Popularity brings reach, and reach brings more popularity, whatever the quality of what is said. Quick, certain and provocative messages tend to spread faster than careful ones, and they can shape the thinking of people who have not yet learned to weigh a claim. We would rather reach be earned via quality of content rather than by appealing to biological primitives within each of us.</P>
        <P h="Why it matters.">Information, and the way we share it, may be the most powerful technology we have. A society that wants to keep moving forward has to use it wisely. That means being careful stewards of language and of every other way we communicate: writing, images, voice and film.</P>
        <p><strong className="font-medium text-ink">So voice here grows in steps.</strong> Each step shows something before it opens something:</p>
      </div>
      <dl className="my-6">
        {[
          ["Joiner", "Everyone begins in private, reading, watching and writing for themselves. Nothing you write is seen until you choose to share it."],
          ["Classmate", "Sharing opens once you have done real work: notes across several pillars and in several formats. It shows you have started by thinking, not by broadcasting."],
          ["Fellow", "Teaching is for credentialed experts who are also learners here, with a body of their own notes, and who are approved by the editor. It shows expertise held with humility."],
          ["Host", "Going live is for Fellows who have completed at least two series, again approved by the editor. It shows care sustained over time."],
        ].map(([k, d], i) => (
          <div key={k} className="grid grid-cols-[110px_minmax(0,1fr)] gap-4 border-b border-line py-3.5">
            <dt><span className="font-mono text-muted">{i + 1}</span><span className="block text-sm font-medium">{k}</span></dt>
            <dd className="font-serif text-[17px] text-ink2">{d}</dd>
          </div>
        ))}
      </dl>
      <p className="-mt-2 mb-6 font-sans text-sm text-ink2">Curators, Classmates and Fellows who look after a pillar, help the editor keep the standard. <Link href="/curators" className="text-green underline underline-offset-4">Become a curator →</Link></p>
      <div className="flex flex-col gap-5 font-serif text-[18px] leading-relaxed text-ink2">
        <P h="What this protects.">Members are spared careless influence. People who create content are held to a standard that matches how far their words can travel. And the conversation stays worth having.</P>
        <p className="font-medium text-ink">On a civil medium, reach follows effort and care, not volume.</p>
        <P h="What we count, and why.">We count visits, videos watched and notes written as plain totals, with no names and no cookies, so we can see which parts of the library help people think. We count to understand the site, never to make people stay longer.</P>
        <p className="font-sans text-sm"><Link href="/join" className="text-green underline underline-offset-4">See the growth journey on the Join page →</Link></p>
      </div>
    </>
  );
}

function Editorial() {
  return (
    <>
      <PageTitle kicker="Civil Standards" title="How we choose and check">
        Every work says how sure we are, who chose it and what was checked. Famous names get the same honest check as everyone else.
      </PageTitle>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em]">Evidence levels</h2>
      <dl className="mb-10">
        {([1, 2, 3, 4, 5] as Evidence[]).map((k) => (
          <div key={k} className="grid grid-cols-[110px_minmax(0,1fr)] gap-4 border-b border-line py-3.5">
            <dt><span className="font-mono">{EVIDENCE[k].m}</span><span className="block text-sm font-medium">{EVIDENCE[k].k}</span></dt>
            <dd className="font-serif text-[17px] text-ink2">{EVIDENCE[k].d}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-4 font-serif text-[18px] leading-relaxed text-ink2">
        <p><strong className="font-medium text-ink">The Frontier waits six weeks.</strong> Nothing enters it until six weeks after it was published, so the first replies and corrections can arrive.</p>
        <p><strong className="font-medium text-ink">Words that build.</strong> No fear, outrage or fatalism. We frame knowledge around how things work, care, agency and discovery.</p>
        <p><strong className="font-medium text-ink">A person decides.</strong> AI may suggest; nothing is published without the editor.</p>
      </div>
    </>
  );
}

function Words() {
  return (
    <>
      <PageTitle kicker="Civil Standards" title="Stewardship of words">
        Strict with our own words, generous with other people’s. Words do things in the world, so we look after them.
      </PageTitle>
      <div className="flex flex-col gap-5 font-serif text-[18px] leading-relaxed text-ink2" data-testid="standard-words">
        <P h="Words travel.">A concept is an idea held in a word. A context is where the word is used. The same word means different things in different places: “binary” in computing is not “binary” in a conversation about identity. Words move between contexts like money between countries, and that freedom is part of what makes language powerful.</P>
        <P h="So we owe them care.">When we use a word, we know which sense we mean and we use it carefully. When others use a word loosely, we read them generously and don’t take them more seriously than they meant. Both halves matter.</P>
        <P h="Where words land.">Every word lands somewhere and turns into action. Words land hardest in engineering, where they become things that work or fail, and reality checks them. Everywhere else, the check is slow and blurred, so we have to put it in ourselves.</P>
        <P h="Reach raises the standard.">The further words travel, the more care they owe. A loose word between friends matters little. An inflated word seen by millions wears the language down for everyone.</P>
      </div>

      <h2 className="mb-3 mt-10 text-sm font-semibold uppercase tracking-[0.12em]">The order of values for words</h2>
      <ol className="mb-3">
        {VALUE_ORDER.map((v, i) => (
          <li key={v.name} className="grid grid-cols-[40px_minmax(0,1fr)] gap-3 border-b border-line py-3.5">
            <span className="font-mono text-muted">{i + 1}</span>
            <span><span className="block font-medium">{v.name}</span><span className="font-serif text-[17px] text-ink2">{v.line}</span></span>
          </li>
        ))}
      </ol>
      <p className="mb-10 font-sans text-sm text-ink2">Like engineering’s order (safety, then function, then cost, then looks). Entertainment is welcome; it just sits in its place. This is a hierarchy, not censorship.</p>

      <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em]">The everyone test</h2>
      <p className="mb-10 font-serif text-[18px] leading-relaxed text-ink2">Before we publish, and when we read: <em>if everyone acted, or read it, like this, would the world be better than it is today?</em> The answer is yes, or a correction. If it’s a correction, we say what it is and why the corrected way is good for everyone.</p>

      <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em]">What we hold ourselves to</h2>
      <ul className="mb-10 flex flex-col gap-3 font-serif text-[18px] leading-relaxed text-ink2">
        <li><strong className="font-medium text-ink">Every work carries its frame.</strong> Each work in the library is labelled {FRAMES.map((f) => f.name).join(", ").replace(/, ([^,]*)$/, " or $1")}, so you know how it was made to be taken. Dressing one frame up as another (an advert as a story, persuasion as fact) is counterfeit.</li>
        <li><strong className="font-medium text-ink">We grade words, never people.</strong> A word in a text can be {GRADES.map((g) => g.name.toLowerCase()).join(", ").replace(/, ([^,]*)$/, " or $1")}. We use the scale to read texts and public speech, not to judge members.</li>
        <li><strong className="font-medium text-ink">Reading is a skill we teach.</strong> Like reading or arithmetic, it can be learned, practised and graded.</li>
        <li><strong className="font-medium text-ink">Freedom of speech stays whole.</strong> Everyone may speak in every frame. What we teach is noticing which frame you’re in.</li>
      </ul>
      <div className="flex flex-wrap gap-x-6 gap-y-2 font-sans text-sm">
        <Link href="/reading" className="text-green underline underline-offset-4">How to read anything →</Link>
        <Link href="/concepts" className="text-green underline underline-offset-4">Concepts and context →</Link>
        <Link href="/reading/practice" className="text-green underline underline-offset-4">Practise reading →</Link>
      </div>
    </>
  );
}

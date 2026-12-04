import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { FRAMES, GRADES, STACK, STEPS } from "@/lib/reading";

export const metadata: Metadata = {
  title: "How to read anything",
  description: "How meaning travels from the world to your mind, the eight frames anything is made in, and six steps for reading it well.",
};

// How to read anything (owner, 4 Dec 2026): the reference page the frame labels, the concept grid and reading practice
// all link to. The stack (where meaning comes from), the eight frames with their application points, the six steps,
// and the grading scale for words.
const H2 = ({ id, kicker, children }: { id: string; kicker: string; children: React.ReactNode }) => (
  <div className="mb-5" id={id}><div className="kicker mb-2">{kicker}</div><h2 className="font-serif text-[clamp(28px,3.4vw,36px)] font-normal leading-tight">{children}</h2></div>
);

export default function ReadingPage() {
  return (
    <main className="mx-auto max-w-[1000px] px-4 pb-24 pt-12 sm:px-8">
      <PageTitle kicker="Stewardship of words" title="How to read anything">
        Everything you read, watch or hear was made to be taken a certain way. Knowing which way, and what follows if you take it, is a skill. Here it is in full.
      </PageTitle>
      <nav aria-label="On this page" className="mb-12 flex flex-wrap gap-2 text-sm">
        {[["#stack", "1. How meaning travels"], ["#frames", "2. The eight frames"], ["#steps", "3. Six steps"], ["#grades", "4. Grading the words"]].map(([h, l]) => <a key={h} href={h} className="min-h-10 rounded-full border border-line px-4 py-2 hover:border-ink">{l}</a>)}
      </nav>

      <section className="mb-16 scroll-mt-24" aria-labelledby="stack">
        <H2 id="stack" kicker="1 · Where meaning comes from">How meaning travels</H2>
        <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-4 font-serif text-[18px] leading-relaxed text-ink2">
            <p>Meaning is translated upwards, layer by layer. Each layer is a translation of the one beneath it, and each is looser than the last. You can’t argue with gravity, you can barely argue with what you see, and you can argue for ever about a word.</p>
            <p>Words do their most powerful work when they travel <strong className="font-medium text-ink">back down</strong>: into action, then into the physical world. Engineering is words making that whole journey, which is why reality checks them. Much of what is said in public never makes the trip back, so nothing checks it but us.</p>
            <p><strong className="font-medium text-ink">Check down the stack.</strong> For any word, ask: what experience is this about, and what in the world is that experience of? If you can’t trace it down, it’s floating.</p>
            <p><strong className="font-medium text-ink">Is it shared because it’s real, or does it seem real because it’s shared?</strong> Agreement about what we see comes from shared senses and a shared world, so it’s worth trusting. Agreement about words can come from a trend or an echo chamber. Many people reading independently, and arriving at the same place, is real agreement. Many people copying each other is one mistake repeated.</p>
          </div>
          <ol className="flex flex-col-reverse gap-1.5" data-testid="reading-stack">
            {STACK.map((l, i) => (
              <li key={l.name} className="relative border border-line px-4 py-3" style={{ background: `color-mix(in srgb, #1B4332 ${8 + (STACK.length - 1 - i) * 14}%, #F8F7F4)`, color: i < 2 ? "#F8F7F4" : undefined }}>
                <span className="font-mono text-xs opacity-70">{i + 1}</span> <span className="font-medium">{l.name}</span>
                <span className="block text-[14px] opacity-85">{l.line}</span>
              </li>
            ))}
          </ol>
        </div>
        <p className="mt-4 text-[13px] text-muted md:text-right">Read from the bottom up: each layer is translated into the one above. Action runs back down.</p>
      </section>

      <section className="mb-16 scroll-mt-24" aria-labelledby="frames">
        <H2 id="frames" kicker="2 · What was it made as?">The eight frames</H2>
        <p className="mb-6 max-w-[720px] font-serif text-[18px] leading-relaxed text-ink2">Every piece of language is made in a frame. Each frame has an <strong className="font-medium text-ink">application point</strong>, the place it’s meant to land, and a rule for how to take it. They run from where words land lightest to where they land hardest. Above them all sits engineering, where fact and instruction become things that work or fail.</p>
        <ul className="grid gap-3 sm:grid-cols-2" data-testid="reading-frames">
          {FRAMES.map((f) => (
            <li key={f.id} id={`frame-${f.id}`} className="scroll-mt-24 border border-line bg-card p-5">
              <div className="mb-2 flex items-baseline justify-between gap-3"><span className="inline-flex items-center rounded-full border border-green px-3 py-0.5 text-sm font-medium text-green">{f.name}</span><span className="text-xs text-muted">Rung {f.rung} of 8</span></div>
              <p className="mb-3 text-[15px] text-ink2">{f.what} <span className="text-muted">For example: {f.example}</span></p>
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-[14px]">
                <dt className="text-muted">Lands in</dt><dd>{f.lands}</dd>
                <dt className="text-muted">Take it as</dt><dd>{f.takeAs}</dd>
                <dt className="text-muted">Never</dt><dd>{f.never}</dd>
              </dl>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[14px] text-ink2"><strong className="font-medium">Mislabelling is counterfeit.</strong> Persuasion dressed as fact, or an advert dressed as a story, borrows trust it hasn’t earned. Every work in our library carries its frame.</p>
      </section>

      <section className="mb-16 scroll-mt-24" aria-labelledby="steps">
        <H2 id="steps" kicker="3 · The interpretation framework">Six steps to read anything</H2>
        <ol className="flex flex-col" data-testid="reading-steps">
          {STEPS.map((s, i) => (
            <li key={s.name} className="grid grid-cols-[44px_minmax(0,1fr)] gap-3 border-b border-line py-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-green font-medium text-paper">{i + 1}</span>
              <span><span className="block font-medium">{s.name}: <span className="font-serif font-normal italic">{s.ask}</span></span><span className="text-[15px] text-ink2">{s.why}</span></span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-[14px] text-ink2">A <strong className="font-medium">context leak</strong> is words carried out of the frame they were made in: a joke taken as news, a song taken as a way to live, an advert’s promise taken as a fact.</p>
      </section>

      <section className="mb-16 scroll-mt-24" aria-labelledby="grades">
        <H2 id="grades" kicker="4 · How a word is used">Grading the words</H2>
        <p className="mb-5 max-w-[720px] font-serif text-[18px] leading-relaxed text-ink2">We grade how a word is used in a text, never the person who used it. Alongside the grade, ask two more things: how far do these words travel, and what do they change?</p>
        <ul className="flex flex-col" data-testid="reading-grades">
          {GRADES.map((g) => (
            <li key={g.id} className="grid grid-cols-[120px_minmax(0,1fr)] items-baseline gap-3 border-b border-line py-3">
              <span className="font-medium" style={{ color: g.colour }}>{g.name}</span><span className="text-[15px] text-ink2">{g.line}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <Link href="/reading/practice" className="group border border-green bg-wash p-6 hover:bg-card" data-testid="reading-to-practice">
          <div className="kicker mb-2 !text-green">Try it</div><div className="font-serif text-2xl group-hover:underline group-hover:underline-offset-4">Practise reading</div>
          <p className="mt-1 text-[15px] text-ink2">Read a passage, write your reading first, then see the standard. Private to you.</p>
        </Link>
        <Link href="/concepts" className="group border border-line bg-card p-6 hover:border-ink">
          <div className="kicker mb-2">Words in their places</div><div className="font-serif text-2xl group-hover:underline group-hover:underline-offset-4">Concepts and context</div>
          <p className="mt-1 text-[15px] text-ink2">The same word across science, everyday speech, politics and advertising, and how each use is graded.</p>
        </Link>
      </section>
    </main>
  );
}

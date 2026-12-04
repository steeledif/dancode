import Link from "next/link";
import type { ReactNode } from "react";
import GetApp from "./GetApp";
import { EventsFooterLink } from "./Events";
import { GreekKey } from "./Motifs";
import { Logo } from "./Logo";
import { WelcomeLink } from "./Welcome";

// The footer in four groups (owner, 4 Dec 2026: "it's one long list").
const a = "text-green hover:text-ink";
const GROUPS: { title: string; links: ReactNode[] }[] = [
  { title: "Explore", links: [
    <Link key="c" href="/classroom" className={a}>The Classroom</Link>,
    <Link key="co" href="/commons" className={a}>The Commons</Link>,
    <Link key="l" href="/library" className={a}>Library</Link>,
    <Link key="t" href="/concepts" className={a}>Concepts and context</Link>,
    <Link key="rd" href="/reading" className={a}>How to read anything</Link>,
    <Link key="cm" href="/cm" className={a}>CM: Value everything</Link>,
    <Link key="s" href="/search" className={a}>Search</Link>,
  ] },
  { title: "Your space", links: [
    <Link key="st" href="/studio" className={a}>My Studio</Link>,
    <Link key="b" href="/studio/book" className={a}>Commonplace book</Link>,
    <Link key="le" href="/letters" className={a}>Letters</Link>,
    <Link key="rp" href="/reading/practice" className={a}>Reading practice</Link>,
    <GetApp key="app" variant="footer" />,
  ] },
  { title: "Take part", links: [
    <Link key="j" href="/join" className={a}>Join</Link>,
    <Link key="fl" href="/lab" className={a}>The Frame Lab</Link>,
    <Link key="sr" href="/sorting-room" className={a}>The Sorting Room</Link>,
    <Link key="bc" href="/clubs" className={a}>Book clubs</Link>,
    <EventsFooterLink key="ev" className={a} />,
    <Link key="cu" href="/curators" className={a}>Become a curator</Link>,
    <Link key="p" href="/patron" className={a}>Become a patron</Link>,
  ] },
  { title: "About", links: [
    <WelcomeLink key="w" className={`self-start text-left ${a}`} />,
    <Link key="cs" href="/standard" className={a}>Civil Standards</Link>,
    <Link key="pr" href="/privacy" className={a}>Privacy</Link>,
    <Link key="te" href="/terms" className={a}>Terms</Link>,
    <Link key="be" href="/bench" className={a}>Curator’s Bench</Link>,
  ] },
];

export default function Footer() {
  return (
    <footer className="mt-auto print:hidden">
      <GreekKey />
      <div className="mx-auto grid max-w-[1240px] gap-10 px-4 py-10 sm:px-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,2.4fr)]">
        <div>
          <Logo tagline size={30} />
          <p className="mt-3 max-w-xs font-serif text-[15px] text-ink2">A living library and thinking studio. No feeds, no counts, no autoplay. Read slowly; make something.</p>
          <p className="mt-4 text-[13px] text-muted">Effort over attention.<br />Preview build · all content shown is sample content.</p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-8 text-sm sm:grid-cols-4">
          {GROUPS.map((g) => (
            <div key={g.title} className="flex flex-col gap-2.5">
              <h2 className="kicker mb-1">{g.title}</h2>
              {g.links}
            </div>
          ))}
        </nav>
      </div>
    </footer>
  );
}

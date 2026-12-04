import Link from "next/link";
import { GreekKey } from "./Motifs";
import { Logo } from "./Logo";
import { WelcomeLink } from "./Welcome";

export default function Footer() {
  return (
    <footer className="mt-auto print:hidden">
      <GreekKey />
      <div className="mx-auto grid max-w-[1240px] gap-8 px-4 py-10 sm:px-8 md:grid-cols-3">
        <div>
          <Logo tagline size={30} />
          <p className="mt-3 max-w-xs font-serif text-[15px] text-ink2">A living library and thinking studio. No feeds, no counts, no autoplay. Read slowly; make something.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2 text-sm">
          <Link href="/patron" className="text-green hover:text-ink">Become a patron</Link>
          <Link href="/curators" className="text-green hover:text-ink">Become a curator</Link>
          <Link href="/clubs" className="text-green hover:text-ink">Book clubs</Link>
          <Link href="/concepts" className="text-green hover:text-ink">Concept threads</Link>
          <Link href="/standard" className="text-green hover:text-ink">Civil Standards</Link>
          <WelcomeLink className="self-start text-left text-green hover:text-ink" />
          <Link href="/bench" className="text-green hover:text-ink">Curator’s Bench (editors)</Link>
          <span className="flex gap-4"><Link href="/privacy" className="text-green hover:text-ink">Privacy</Link><Link href="/terms" className="text-green hover:text-ink">Terms</Link></span>
        </nav>
        <p className="text-[13px] text-muted md:text-right">Effort over attention.<br />Preview build · all content shown is sample content.</p>
      </div>
    </footer>
  );
}

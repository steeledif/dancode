import Link from "next/link";
import { GreekKey } from "./Motifs";

export default function Footer() {
  return (
    <footer className="mt-auto">
      <GreekKey />
      <div className="mx-auto grid max-w-[1240px] gap-8 px-4 py-10 sm:px-8 md:grid-cols-3">
        <div>
          <div className="text-[13px] font-semibold tracking-[0.2em]">BEST IN CLASS</div>
          <div className="mt-1 font-serif text-[15px] italic text-green">A civil medium</div>
          <p className="mt-3 max-w-xs font-serif text-[15px] text-ink2">A living library and thinking studio. No feeds, no counts, no autoplay. Read slowly; make something.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2 text-sm">
          <Link href="/patron" className="text-green hover:text-ink">Become a patron</Link>
          <Link href="/standard" className="text-green hover:text-ink">Editorial Standard</Link>
          <span className="text-muted">RSS feed · coming soon</span>
          <Link href="/bench" className="text-green hover:text-ink">Curator’s Bench (editors)</Link>
        </nav>
        <p className="text-[13px] text-muted md:text-right">Effort over attention.<br />Preview build · all content shown is sample content.</p>
      </div>
    </footer>
  );
}

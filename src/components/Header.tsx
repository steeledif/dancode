"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { pillarOf, type PillarId } from "@/lib/content";
import { useStudio } from "@/lib/studio";
import { ModeIcon } from "./ModeSwitch";

// Each menu item has its own pillar colour, shown as a thin brush stroke under the word
// on hover, and kept under the page you're on (owner, 28 Nov 2026).
const NAV: { href: string; label: string; colour: PillarId; match: (p: string) => boolean }[] = [
  { href: "/", label: "Home", colour: "body", match: (p) => p === "/" || p.startsWith("/library") || p.startsWith("/work") },
  { href: "/classroom", label: "The Classroom", colour: "history", match: (p) => p.startsWith("/classroom") || p.startsWith("/class/") },
  { href: "/commons", label: "The Commons", colour: "medicine", match: (p) => p.startsWith("/commons") || p.startsWith("/members") },
];

/** A thin, slightly uneven stroke of paint. */
export function Brush({ colour, on }: { colour: string; on: boolean }) {
  return (
    <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"
      className={`pointer-events-none absolute -bottom-1 left-[-4%] h-[10px] w-[108%] origin-left transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 ${on ? "scale-x-100" : "scale-x-0"}`}>
      <path fill={colour} fillOpacity={0.85}
        d="M1.5 5.6 C9 3.8 18 4.6 27 4.1 C38 3.4 49 4.9 61 4.2 C72 3.6 83 4.4 92 3.9 C95.5 3.7 98 4.3 98.8 5 C99.4 5.8 97.6 6.6 94.5 6.7 C84 7.1 73 6.4 62 7 C50 7.6 38 6.6 27 7.3 C18 7.8 9.5 7.1 3.5 7.7 C1.2 7.9 0.4 6.6 1.5 5.6 Z" />
    </svg>
  );
}

function MenuLink({ href, label, colour, on, className = "" }: { href: string; label: string; colour: PillarId; on: boolean; className?: string }) {
  return (
    <Link href={href} aria-current={on ? "page" : undefined}
      className={`group relative inline-flex whitespace-nowrap text-sm font-medium ${on ? "text-ink" : "text-muted hover:text-ink"} ${className}`}>
      <span className="relative">
        {label}
        <Brush colour={pillarOf(colour).colour} on={on} />
      </span>
    </Link>
  );
}

export default function Header() {
  const path = usePathname() || "/";
  const studio = path.startsWith("/studio");
  const { openStudio } = useStudio();
  const join = path.startsWith("/join");
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto grid max-w-[1240px] grid-cols-[1fr_auto] items-center gap-x-3 px-4 pt-2 sm:px-8 md:h-16 md:grid-cols-[1fr_auto_1fr] md:gap-6 md:pt-0">
        <Link href="/" className="justify-self-start text-[13px] font-semibold tracking-[0.2em] text-ink no-underline md:col-start-1">BEST IN CLASS<span className="ml-2.5 hidden font-serif text-[13px] font-normal italic tracking-normal text-muted lg:inline">A civil medium</span></Link>
        <nav aria-label="Main" className="col-span-2 row-start-2 flex gap-6 overflow-x-auto md:col-span-1 md:col-start-2 md:row-start-1 md:gap-8">
          {NAV.map((n) => <MenuLink key={n.href} href={n.href} label={n.label} colour={n.colour} on={n.match(path)} className="py-3 md:py-5" />)}
        </nav>
        <div className="col-start-2 row-start-1 flex items-center gap-4 justify-self-end md:col-start-3">
          <ModeIcon />
          <MenuLink href="/join" label="Join" colour="philosophy" on={join} className="py-2" />
          <button type="button" onClick={openStudio} aria-haspopup="dialog"
            className="group relative whitespace-nowrap rounded-full border border-chip px-4 py-2 text-sm font-medium text-ink hover:border-ink">
            <span className="relative">My Studio<Brush colour={pillarOf("psychology").colour} on={studio} /></span>
          </button>
        </div>
      </div>
    </header>
  );
}

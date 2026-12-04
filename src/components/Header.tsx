"use client";
import Link from "next/link";
import { Logo } from "./Logo";
import { usePathname } from "next/navigation";
import { pillarOf, type PillarId } from "@/lib/content";
import { ModeIcon } from "./ModeSwitch";

// Menu items: plain words; the current page is shown in full ink (paint strokes removed, owner 30 Nov 2026)
// on hover, and kept under the page you're on (owner, 28 Nov 2026).
const NAV: { href: string; label: string; colour: PillarId; match: (p: string) => boolean }[] = [
  { href: "/", label: "Home", colour: "body", match: (p) => p === "/" || p.startsWith("/library") || p.startsWith("/work") },
  { href: "/classroom", label: "The Classroom", colour: "history", match: (p) => p.startsWith("/classroom") || p.startsWith("/class/") },
  { href: "/commons", label: "The Commons", colour: "medicine", match: (p) => p.startsWith("/commons") || p.startsWith("/members") },
];

function MenuLink({ href, label, colour, on, className = "" }: { href: string; label: string; colour: PillarId; on: boolean; className?: string }) {
  return (
    <Link href={href} aria-current={on ? "page" : undefined}
      className={`group relative inline-flex whitespace-nowrap text-sm font-medium ${on ? "text-ink" : "text-muted hover:text-ink"} ${className}`}>
      <span className="relative">
        {label}
      </span>
    </Link>
  );
}

export default function Header() {
  const path = usePathname() || "/";
  const studio = path.startsWith("/studio");
  const join = path.startsWith("/join");
  return (
    <header className="print:hidden sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto grid max-w-[1240px] grid-cols-[1fr_auto] items-center gap-x-3 px-4 pt-2 sm:px-8 md:h-16 md:grid-cols-[1fr_auto_1fr] md:gap-6 md:pt-0">
        <Link href="/" aria-label="Best in Class, home" className="inline-flex items-center gap-3 justify-self-start no-underline md:col-start-1"><Logo size={24} /><span className="hidden font-serif text-[13px] italic text-muted xl:inline">A civil medium</span></Link>
        <nav aria-label="Main" className="col-span-2 row-start-2 flex items-center gap-6 overflow-x-auto md:col-span-1 md:col-start-2 md:row-start-1 md:gap-8">
          {NAV.map((n) => <MenuLink key={n.href} href={n.href} label={n.label} colour={n.colour} on={n.match(path)}
            className={n.href === "/" ? `my-1.5 rounded-full border px-4 py-1.5 md:my-0 md:py-2 ${n.match(path) ? "border-ink" : "border-chip hover:border-ink"}` : "py-3 md:py-5"} />)}
        </nav>
        <div className="col-start-2 row-start-1 flex items-center gap-1 justify-self-end sm:gap-4 md:col-start-3">
          <Link href="/search" aria-label="Search" title="Search" className="flex h-11 w-11 items-center justify-center rounded-full text-ink2 hover:bg-hover hover:text-ink">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
          </Link>
          <span className="hidden sm:contents"><ModeIcon /></span>
          <MenuLink href="/join" label="Join" colour="philosophy" on={join} className="px-1 py-2" />
          {/* The menu button goes to the My Studio page; the floating button opens the pop-up (owner, 30 Nov 2026). */}
          <Link href="/studio" aria-current={studio ? "page" : undefined}
            className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium text-ink no-underline ${studio ? "border-ink" : "border-chip hover:border-ink"}`}>
            My Studio
          </Link>
        </div>
      </div>
    </header>
  );
}

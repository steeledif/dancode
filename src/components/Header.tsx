"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Home", match: (p: string) => p === "/" || p.startsWith("/library") || p.startsWith("/work") },
  { href: "/classroom", label: "The Classroom", match: (p: string) => p.startsWith("/classroom") || p.startsWith("/class/") },
  { href: "/commons", label: "The Commons", match: (p: string) => p.startsWith("/commons") || p.startsWith("/members") },
];

export default function Header() {
  const path = usePathname() || "/";
  const studio = path.startsWith("/studio");
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto grid max-w-[1240px] grid-cols-[1fr_auto] items-center gap-x-3 px-4 pt-2 sm:px-8 md:h-16 md:grid-cols-[1fr_auto_1fr] md:gap-6 md:pt-0">
        <Link href="/" className="justify-self-start text-[13px] md:col-start-1 font-semibold tracking-[0.2em] text-ink no-underline">BEST IN CLASS</Link>
        <nav aria-label="Main" className="col-span-2 row-start-2 flex gap-6 overflow-x-auto md:col-span-1 md:col-start-2 md:row-start-1 md:gap-8">
          {NAV.map((n) => {
            const on = n.match(path);
            return (
              <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined}
                className={`whitespace-nowrap border-b-[1.5px] py-3 text-sm font-medium md:py-5 ${on ? "border-green text-green" : "border-transparent text-muted hover:text-ink"}`}>
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="col-start-2 row-start-1 flex items-center gap-2 justify-self-end md:col-start-3">
        <Link href="/join" aria-current={path.startsWith("/join") ? "page" : undefined}
          className={`whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium ${path.startsWith("/join") ? "text-green underline underline-offset-4" : "text-ink hover:text-green"}`}>
          Join
        </Link>
        <Link href="/studio" aria-current={studio ? "page" : undefined}
          className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium ${studio ? "border-green bg-green text-paper" : "border-chip text-ink hover:border-ink"}`}>
          My Studio
        </Link>
        </div>
      </div>
    </header>
  );
}

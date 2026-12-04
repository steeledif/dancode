"use client";
// CM's own header and footer (docs/civic-media/PLAN.md §6): its own look, never Best in Class's menus.
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { CM, SHELF } from "@/lib/cm";
import { FRAMES } from "@/lib/reading";

/** The CM mark: the letters on a dark tile, standing on eight bars, one per shelf. */
export function CmMark({ size = 34 }: { size?: number }) {
  return (
    <svg viewBox="0 0 40 44" width={size} height={size * 44 / 40} aria-hidden="true" focusable="false">
      <rect width="40" height="36" rx="5" fill="#18181B" />
      <text x="20" y="25" textAnchor="middle" fontFamily="Newsreader, Georgia, serif" fontSize="19" fontWeight="600" fill="#F8F7F4" letterSpacing="0.5">CM</text>
      {FRAMES.map((f, i) => <rect key={f.id} x={i * 5} y={39} width={5} height={5} fill={SHELF[f.id].colour} />)}
    </svg>
  );
}

const NAV = [{ href: "/cm", name: "Shelves" }, { href: "/cm/post", name: "Post" }, { href: "/cm/how", name: "How it works" }, { href: "/cm/you", name: "You" }];

export default function CmShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const on = (h: string) => (h === "/cm" ? path === "/cm" || path.startsWith("/cm/p/") : path.startsWith(h));
  return (
    <div className="flex min-h-screen flex-col" data-site="cm">
      <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur print:hidden">
        <div className="mx-auto flex h-14 max-w-[1100px] items-center gap-3 px-4 sm:px-8">
          <Link href="/cm" className="flex shrink-0 items-center gap-2.5" aria-label={`${CM.name}, ${CM.short} Home`} data-testid="cm-home">
            <CmMark size={26} />
            <span className="hidden flex-col leading-none sm:flex"><span className="font-serif text-[19px] font-semibold tracking-tight">CM</span><span className="mt-0.5 font-serif text-[12px] italic text-muted">{CM.short}</span></span>
          </Link>
          <nav aria-label="CM" className="ml-auto flex items-center gap-0.5 text-[14px]">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={on(n.href) ? "page" : undefined} data-testid={`cm-nav-${n.name.split(" ")[0].toLowerCase()}`}
                className={`flex min-h-11 items-center whitespace-nowrap rounded-full px-2.5 sm:px-3.5 ${on(n.href) ? "bg-ink text-paper" : "text-ink hover:bg-hover"} ${n.href === "/cm/post" && !on(n.href) ? "font-medium" : ""}`}>{n.name}</Link>
            ))}
          </nav>
        </div>
      </header>
      <div id="content" className="flex-1">{children}</div>
      <footer className="mt-16 border-t border-line print:hidden">
        <div className="flex h-1.5">{FRAMES.map((f) => <span key={f.id} className="flex-1" style={{ background: SHELF[f.id].colour }} />)}</div>
        <div className="mx-auto flex max-w-[1100px] flex-col gap-6 px-4 py-10 sm:flex-row sm:justify-between sm:px-8">
          <div>
            <div className="flex items-center gap-2.5"><CmMark size={30} /><span className="font-serif text-[22px] font-semibold">CM</span></div>
            <p className="mt-3 font-serif text-[18px] italic">{CM.long}</p>
            <p className="mt-2 max-w-sm text-[13px] text-muted">Preview. Everything you post or answer is kept in this browser only until accounts arrive. Starter posts and other readers’ totals are made-up samples.</p>
          </div>
          <nav aria-label="CM footer" className="flex flex-col gap-2.5 text-sm">
            <Link href="/cm/how" className="text-ink hover:underline">How CM works</Link>
            <Link href="/cm/how#rules" className="text-ink hover:underline">The rules</Link>
            <Link href="/reading" className="text-ink hover:underline">How to read anything</Link>
            <Link href="/" className="text-ink hover:underline">Best in Class, our sister site: <span className="italic">a civil medium</span></Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

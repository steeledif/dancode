"use client";
// CM's own look (owner, 4 Dec 2026: "similar-ish to YouTube, with our own twist", welcoming to every part of life).
// A top bar with search and Create, a side menu on computers (Home, the eight shelves, You), tabs along the bottom on
// phones. Nothing like Best in Class's quiet library look; the only shared parts are the eight frames and their colours.
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { CM, SHELF, useCm } from "@/lib/cm";
import { FRAMES } from "@/lib/reading";
import { Avatar } from "./Thumb";

/** The CM mark: a rounded tile striped in the eight shelf colours, with the letters on top. */
export function CmMark({ size = 30 }: { size?: number }) {
  return (
    <svg viewBox="0 0 44 32" width={size * 44 / 32} height={size} aria-hidden="true" focusable="false">
      <defs><clipPath id="cm-tile"><rect width="44" height="32" rx="9" /></clipPath></defs>
      <g clipPath="url(#cm-tile)">{FRAMES.map((f, i) => <rect key={f.id} x={i * 5.5} y="0" width="5.6" height="32" fill={SHELF[f.id].colour} />)}</g>
      <text x="22" y="22.5" textAnchor="middle" fontFamily="Roboto, Inter, sans-serif" fontSize="16" fontWeight="900" fill="#fff" stroke="rgba(0,0,0,.45)" strokeWidth="2.4" paintOrder="stroke" letterSpacing="-0.3">CM</text>
    </svg>
  );
}

const I = {
  home: "M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z", you: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9a8 8 0 0 1 16 0",
  how: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-5v.01M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.2",
  plus: "M12 5v14M5 12h14", search: "M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15zm5.3-2.2L21 21", menu: "M4 6h16M4 12h16M4 18h16",
};
export const Icon = ({ d, size = 22, className = "" }: { d: string; size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className}><path d={d} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

function Search() {
  const router = useRouter();
  const q = useSearchParams().get("q") ?? "";
  return (
    <form role="search" className="flex min-w-0 max-w-[560px] flex-1" onSubmit={(e) => { e.preventDefault(); const v = new FormData(e.currentTarget).get("q")?.toString().trim(); router.push(v ? `/cm?q=${encodeURIComponent(v)}` : "/cm"); }}>
      <input key={q} name="q" defaultValue={q} placeholder="Search CM" aria-label="Search CM" className="h-10 min-w-0 flex-1 rounded-l-full border border-[#ccc] bg-white px-4 text-[15px] outline-none focus:border-[#1c62b9]" data-testid="cm-search" />
      <button type="submit" aria-label="Search" className="flex h-10 w-14 shrink-0 items-center justify-center rounded-r-full border border-l-0 border-[#ccc] bg-[#f8f8f8] hover:bg-[#f0f0f0]"><Icon d={I.search} size={20} /></button>
    </form>
  );
}

function SideLink({ href, on, children, testid }: { href: string; on: boolean; children: ReactNode; testid?: string }) {
  return <Link href={href} aria-current={on ? "page" : undefined} data-testid={testid}
    className={`flex min-h-10 items-center gap-5 rounded-[10px] px-3 text-[14px] ${on ? "bg-[#f2f2f2] font-semibold" : "hover:bg-[#f2f2f2]"}`}>{children}</Link>;
}

function Side({ wide }: { wide: boolean }) {
  const path = usePathname(), sp = useSearchParams(), shelf = sp.get("shelf");
  const home = path === "/cm" && !shelf && !sp.get("q");
  if (!wide) return (
    <nav aria-label="CM" className="hidden w-[76px] shrink-0 flex-col items-center gap-1 pt-1 lg:flex">
      {[["/cm", I.home, "Home"], ["/cm/post", I.plus, "Create"], ["/cm/you", I.you, "You"], ["/cm/how", I.how, "How it works"]].map(([h, d, n]) => (
        <Link key={h} href={h} className="flex w-[68px] flex-col items-center gap-1 rounded-[10px] py-3.5 text-[10px] hover:bg-[#f2f2f2]"><Icon d={d} />{n}</Link>
      ))}
    </nav>
  );
  return (
    <nav aria-label="CM" className="hidden w-[232px] shrink-0 flex-col gap-0.5 px-3 pb-6 pt-1 lg:flex" data-testid="cm-side">
      <SideLink href="/cm" on={home} testid="cm-nav-home"><Icon d={I.home} />Home</SideLink>
      <SideLink href="/cm/you" on={path.startsWith("/cm/you")} testid="cm-nav-you"><Icon d={I.you} />You</SideLink>
      <SideLink href="/cm/post" on={path.startsWith("/cm/post")} testid="cm-nav-post"><Icon d={I.plus} />Create</SideLink>
      <hr className="my-3 border-[#e5e5e5]" />
      <h2 className="px-3 pb-1 text-[16px] font-semibold">Shelves</h2>
      <p className="px-3 pb-2 text-[12px] text-[#606060]">Everything sorted by how it’s meant to land.</p>
      {FRAMES.map((f) => (
        <SideLink key={f.id} href={`/cm?shelf=${f.id}`} on={shelf === f.id} testid={`cm-side-${f.id}`}>
          <span className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-white" style={{ background: SHELF[f.id].colour }}>{f.name[0]}</span>{f.name}
        </SideLink>
      ))}
      <hr className="my-3 border-[#e5e5e5]" />
      <SideLink href="/cm/how" on={path.startsWith("/cm/how")} testid="cm-nav-how"><Icon d={I.how} />How CM works</SideLink>
      <SideLink href="/reading" on={false}><Icon d="M4 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H4zM20 5h-6" />How to read anything</SideLink>
      <p className="mt-5 px-3 text-[12px] leading-relaxed text-[#606060]"><strong className="font-semibold text-[#0f0f0f]">{CM.long}</strong><br />Preview: your posts and answers stay in this browser until accounts arrive. Starter posts are made-up samples.<br /><Link href="/" className="underline">Our sister site: Best in Class</Link></p>
    </nav>
  );
}

export default function CmShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const cm = useCm();
  const watch = path.startsWith("/cm/p/");
  const [wide, setWide] = useState(true);
  const side = wide && !watch;
  return (
    <div className="min-h-screen bg-white font-cm text-[#0f0f0f]" data-site="cm">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700;900&display=swap" precedence="default" />
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 bg-white/95 px-3 backdrop-blur sm:gap-4 sm:px-4 print:hidden">
        <button type="button" aria-label={side ? "Narrow the menu" : "Open the menu"} onClick={() => setWide(!wide)} className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-[#f2f2f2] lg:flex"><Icon d={I.menu} /></button>
        <Link href="/cm" className="flex shrink-0 items-center gap-1.5" aria-label={`${CM.name} home`} data-testid="cm-home">
          <CmMark size={26} /><span className="hidden text-[20px] font-black tracking-[-0.04em] sm:inline">CM</span>
          <sup className="hidden self-start pt-2 text-[10px] text-[#606060] md:inline">{CM.short}</sup>
        </Link>
        <div className="flex min-w-0 flex-1 justify-center"><Suspense><Search /></Suspense></div>
        <Link href="/cm/post" className="hidden h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#f2f2f2] px-4 text-[14px] font-medium hover:bg-[#e5e5e5] sm:flex" data-testid="cm-create"><Icon d={I.plus} size={20} />Create</Link>
        <Link href="/cm/you" aria-label="You" className="shrink-0"><Avatar name={cm.name || "you"} size={32} /></Link>
      </header>
      <div className="flex">
        <Suspense>{!watch && <Side wide={side} />}</Suspense>
        <div id="content" className="min-w-0 flex-1 pb-24 lg:pb-10">{children}</div>
      </div>
      <nav aria-label="CM" className="fixed inset-x-0 bottom-0 z-40 flex h-14 items-stretch justify-around border-t border-[#e5e5e5] bg-white lg:hidden print:hidden" data-testid="cm-tabs">
        {[["/cm", I.home, "Home"], ["/cm/how", I.how, "How it works"]].map(([h, d, n]) => <Link key={h} href={h} className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] ${path === h ? "font-semibold" : ""}`}><Icon d={d} size={22} />{n}</Link>)}
        <Link href="/cm/post" aria-label="Create" className="flex flex-1 items-center justify-center" data-testid="cm-tab-create"><span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#0f0f0f]"><Icon d={I.plus} size={24} /></span></Link>
        {[["/cm/you", I.you, "You"], ["/", "M4 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H4zM20 5h-6", "Best in Class"]].map(([h, d, n]) => <Link key={h} href={h} className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] ${path === h ? "font-semibold" : ""}`}><Icon d={d} size={22} />{n}</Link>)}
      </nav>
    </div>
  );
}

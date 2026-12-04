"use client";
// One post as a card on CM's home page: thumbnail, round avatar, title, maker, label match and age. A card on screen
// for over a second counts once towards today's dose for its shelf (plan §5, the dose dial).
import Link from "next/link";
import { useEffect, useRef } from "react";
import { recordFor, shelfName, useCm, type Post } from "@/lib/cm";
import Thumb, { Avatar } from "./Thumb";

export const ago = (iso: string) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  const n = m < 60 ? Math.max(1, m) : m < 1440 ? Math.round(m / 60) : Math.round(m / 1440);
  const u = m < 60 ? "minute" : m < 1440 ? "hour" : "day";
  return `${n} ${u}${n === 1 ? "" : "s"} ago`;
};
export const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };

export function useTakeIn(p: Post) {
  const cm = useCm();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el || p.mine) return;
    let t: number | undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) t = window.setTimeout(() => cm.takeIn(p), 1000); else window.clearTimeout(t); }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); window.clearTimeout(t); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.id]);
  return ref;
}

export default function PostCard({ p, compact = false }: { p: Post; compact?: boolean }) {
  const cm = useCm();
  const ref = useTakeIn(p);
  const r = cm.readings[p.id];
  const rec = recordFor(p.by, cm.all, cm.readings);
  const who = p.mine ? "You" : p.by;
  const meta = <>{rec.pct === null ? "No readings yet" : `${rec.pct}% label match`} · {ago(p.at)}</>;
  if (compact) return (
    <article ref={ref} className="group flex gap-2" data-testid={`cm-post-${p.id}`}>
      <Link href={`/cm/p/${p.id}`} className="w-[168px] shrink-0" tabIndex={-1} aria-hidden="true"><Thumb p={p} rounded="rounded-lg" /></Link>
      <div className="min-w-0">
        <h3 className="line-clamp-2 text-[14px] font-medium leading-snug"><Link href={`/cm/p/${p.id}`}>{p.title}</Link></h3>
        <p className="mt-1 text-[12px] text-[#606060]">{who}</p>
        <p className="text-[12px] text-[#606060]">{meta}</p>
      </div>
    </article>
  );
  return (
    <article ref={ref} className="group" data-testid={`cm-post-${p.id}`}>
      <Link href={`/cm/p/${p.id}`} className="block transition-[border-radius] duration-200 group-hover:[&>div]:rounded-none" tabIndex={-1} aria-hidden="true"><Thumb p={p} /></Link>
      <div className="mt-3 flex gap-3">
        <Avatar name={who} />
        <div className="min-w-0">
          <h3 className="line-clamp-2 text-[16px] font-medium leading-[1.35]"><Link href={`/cm/p/${p.id}`} className="outline-offset-2">{p.title}</Link></h3>
          <p className="mt-1 text-[14px] text-[#606060]">{who}{p.sample ? " · sample" : ""}{p.paidBy ? ` · paid for by ${p.paidBy}` : ""}</p>
          <p className="text-[14px] text-[#606060]">{meta}</p>
          {!p.mine && (r
            ? <p className="mt-1 text-[12.5px] text-[#606060]" data-testid="cm-took">You took it as {shelfName(r.takenAs)}{r.takenAs === p.frame ? " ✓" : " (not as labelled)"}</p>
            : <Link href={`/cm/p/${p.id}#took`} className="mt-1 inline-block text-[12.5px] font-medium text-[#065fd4]" data-testid="cm-ask">How did you take it?</Link>)}
        </div>
      </div>
    </article>
  );
}

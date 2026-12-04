"use client";
// One post on the shelves. The label is pinned at the top of the card while any of it is on screen. A post on screen
// for over a second counts once towards today's dose for its shelf (plan §5, the dose dial).
import Link from "next/link";
import { useEffect, useRef } from "react";
import { shelfName, useCm, type Post } from "@/lib/cm";
import PostLabel from "./Label";

export const ago = (iso: string) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  return m < 60 ? `${m || 1} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} ${Math.round(m / 1440) === 1 ? "day" : "days"} ago`;
};
export const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };

export default function PostCard({ p }: { p: Post }) {
  const cm = useCm();
  const ref = useRef<HTMLElement>(null);
  const r = cm.readings[p.id];
  useEffect(() => {
    const el = ref.current; if (!el || p.mine) return;
    let t: number | undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) t = window.setTimeout(() => cm.takeIn(p), 1000); else window.clearTimeout(t);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); window.clearTimeout(t); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.id]);
  return (
    <article ref={ref} className="border border-line bg-card" data-testid={`cm-post-${p.id}`}>
      <PostLabel p={p} />
      <div className="px-4 pb-4 pt-3 sm:px-5">
        <h3 className="font-serif text-[21px] leading-snug"><Link href={`/cm/p/${p.id}`} className="hover:underline">{p.title}</Link></h3>
        <p className="mt-1 text-[12.5px] text-muted">{p.mine ? "You" : p.by} · {ago(p.at)}{p.sample ? " · sample" : ""}{p.link ? ` · links to ${host(p.link)}` : ""}</p>
        {p.body && <p className="mt-2 line-clamp-3 text-[15px] text-ink2">{p.body}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-3 text-[13px]">
          {p.mine ? <span className="text-muted">Your post</span>
            : r ? <span className="text-ink2" data-testid="cm-took">You took it as <strong className="font-medium">{shelfName(r.takenAs)}</strong>{r.takenAs === p.frame ? ", as labelled" : ", not as labelled"}</span>
            : <Link href={`/cm/p/${p.id}#took`} className="font-medium text-ink underline underline-offset-4" data-testid="cm-ask">How did you take it?</Link>}
          <Link href={`/cm/p/${p.id}`} className="ml-auto text-muted underline underline-offset-4 hover:text-ink">Open</Link>
        </div>
      </div>
    </article>
  );
}

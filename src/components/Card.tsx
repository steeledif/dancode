import Link from "next/link";
import type { ReactNode } from "react";
import { pillarOf, type PillarId } from "@/lib/content";
import { Motif, PILLAR_MOTIF } from "./Motifs";
import { PillarGlyph, tint } from "./ui";

/** A card with a picture on top and a soft pillar-coloured panel underneath.
 *  Until real pictures exist, the picture is the pillar's own line drawing. */
export function Card({ href, pillar, kicker, title, meta, children, picture, overlay, summary, large = false }: {
  href?: string; pillar: PillarId; kicker: ReactNode; title: string; meta?: ReactNode; children?: ReactNode;
  /** Replaces the line drawing (for example a video in place). */ picture?: ReactNode;
  /** Something placed over the drawing (for example a ▶ Preview button). */ overlay?: ReactNode;
  /** A one-line summary, shown in Vibe only. */ summary?: string;
  /** The same card shown bigger, to fill a row on its own (owner, 30 Nov 2026). */ large?: boolean;
}) {
  const p = pillarOf(pillar);
  const drawing = (
    <div className="plate relative flex aspect-[16/9] items-center justify-center overflow-hidden" style={{ backgroundColor: "#FBF9F3" }}>
      <Motif name={PILLAR_MOTIF[pillar]} accent={pillar} strength={2.6} background={false} className="h-[85%] w-auto" />
    </div>
  );
  const text = (
    <>
      <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: p.colour }}><PillarGlyph id={pillar} />{kicker}</span>
      <span className={`font-serif leading-snug ${large ? "text-[clamp(24px,2.6vw,30px)]" : "text-[21px]"} group-hover:underline group-hover:underline-offset-4`}>{title}</span>
      {meta && <span className={`${large ? "text-sm" : "text-[13px]"} text-muted`}>{meta}</span>}
      {summary && <span className={large ? "pretty max-w-[640px] text-[15px] text-ink2" : "vib-only line-clamp-2 text-[13px] text-ink2"}>{summary}</span>}
      {children}
    </>
  );
  return (
    <div className="flex h-full flex-col overflow-hidden border border-line">
      <div className="relative">
        <div data-pic>{picture ? (
          <>
            <div className="quiet-only">{href ? <Link href={href} tabIndex={-1} aria-hidden="true">{drawing}</Link> : drawing}</div>
            <div className="vib-only bg-sheet p-3">{picture}</div>
          </>
        ) : href ? <Link href={href} tabIndex={-1} aria-hidden="true">{drawing}</Link> : drawing}</div>
        {overlay && <div className="quiet-only absolute right-3 top-3">{overlay}</div>}
      </div>
      {href
        ? <Link href={href} className={`tint-bg group flex flex-1 flex-col gap-1.5 ${large ? "px-6 pb-6 pt-5" : "px-5 pb-5 pt-4"}`} style={tint(p)}>{text}</Link>
        : <div className="tint-bg flex flex-1 flex-col gap-1.5 px-5 pb-5 pt-4" style={tint(p)}>{text}</div>}
    </div>
  );
}

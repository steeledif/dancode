import Link from "next/link";
import type { ReactNode } from "react";
import { pillarOf, type PillarId } from "@/lib/content";
import { Motif, PILLAR_MOTIF } from "./Motifs";
import { PillarGlyph } from "./ui";

/** A card with a picture on top and a soft pillar-coloured panel underneath.
 *  Until real pictures exist, the picture is the pillar's own line drawing. */
export function Card({ href, pillar, kicker, title, meta, children, picture, overlay }: {
  href?: string; pillar: PillarId; kicker: ReactNode; title: string; meta?: ReactNode; children?: ReactNode; picture?: ReactNode;
  /** Something placed over the picture, outside the card's link (for example a ▶ Preview button). */ overlay?: ReactNode;
}) {
  const p = pillarOf(pillar);
  const body = (
    <>
      <div className="plate relative flex aspect-[16/9] items-center justify-center overflow-hidden" style={{ backgroundColor: "#FBF9F3" }}>
        {picture ?? <Motif name={PILLAR_MOTIF[pillar]} accent={pillar} strength={2.6} className="h-[85%] w-auto" />}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-5 pb-5 pt-4" style={{ background: p.tint }}>
        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: p.colour }}><PillarGlyph id={pillar} />{kicker}</span>
        <span className="font-serif text-[21px] leading-snug group-hover:underline group-hover:underline-offset-4">{title}</span>
        {meta && <span className="text-[13px] text-muted">{meta}</span>}
        {children}
      </div>
    </>
  );
  const cls = "group flex flex-col overflow-hidden border border-line";
  const card = href ? <Link href={href} className={cls}>{body}</Link> : <div className={cls}>{body}</div>;
  return overlay ? <div className="relative flex flex-col">{card}<div className="absolute right-3 top-3">{overlay}</div></div> : card;
}

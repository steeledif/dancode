import type { ReactNode } from "react";
import { EVIDENCE, pillarOf, type Evidence, type Glyph, type PillarId } from "@/lib/content";

/** One shape per pillar, so pillars never rely on colour alone. */
export function GlyphMark({ glyph, colour, size = 10 }: { glyph: Glyph; colour: string; size?: number }) {
  const s = size;
  const shape = {
    circle: <circle cx={s / 2} cy={s / 2} r={s / 2} fill={colour} />,
    square: <rect width={s} height={s} fill={colour} />,
    triangle: <polygon points={`${s / 2},0 ${s},${s} 0,${s}`} fill={colour} />,
    diamond: <polygon points={`${s / 2},0 ${s},${s / 2} ${s / 2},${s} 0,${s / 2}`} fill={colour} />,
    half: <path d={`M0 ${s * 0.75} A ${s / 2} ${s / 2} 0 0 1 ${s} ${s * 0.75} Z`} fill={colour} />,
    ring: <circle cx={s / 2} cy={s / 2} r={s / 2 - 1} fill="none" stroke={colour} strokeWidth={2} />,
  }[glyph];
  return <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} aria-hidden="true" className="shrink-0">{shape}</svg>;
}

export function PillarGlyph({ id, size }: { id: PillarId; size?: number }) {
  const p = pillarOf(id);
  return <GlyphMark glyph={p.glyph} colour={p.colour} size={size} />;
}

/** "I · BODY" style label in the pillar's colour, with its glyph. */
export function PillarLabel({ id, tag, n = true, long = false }: { id: PillarId; tag?: string; n?: boolean; long?: boolean }) {
  const p = pillarOf(id);
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: p.colour }}>
      <PillarGlyph id={id} />
      {n && <span>{p.n} ·</span>}
      <span>{long ? p.name : p.short}</span>
      {tag && <span className="font-medium normal-case tracking-normal text-muted">· {tag}</span>}
    </span>
  );
}

/** ■■■□ Strong evidence. With `explain`, adds the plain sentence. */
export function EvidenceMark({ ev, explain = false }: { ev: Evidence; explain?: boolean }) {
  const e = EVIDENCE[ev];
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2 text-xs text-muted">
      <span className="font-mono tracking-tight text-ink" aria-hidden="true">{e.m}</span>
      <span className="font-medium text-ink2">{e.k}</span>
      {explain && <span>{e.d}</span>}
    </span>
  );
}

export function Kicker({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`kicker ${className}`}>{children}</div>;
}

export const btn = {
  primary: "inline-flex items-center justify-center min-h-11 rounded-[2px] border border-green bg-green px-5 text-sm font-medium text-paper hover:bg-green-dark",
  outline: "inline-flex items-center justify-center min-h-11 rounded-[2px] border border-ink bg-transparent px-5 text-sm font-medium text-ink hover:bg-hover",
  quiet: "text-sm text-muted underline underline-offset-4 hover:text-ink",
};

export function chipClass(on: boolean) {
  return `min-h-9 rounded-full border px-3.5 text-[13px] ${on ? "border-green bg-green text-paper" : "border-chip bg-transparent text-ink hover:border-ink"}`;
}

export const PageTitle = ({ kicker, title, children, motifs }: { kicker: ReactNode; title: string; children?: ReactNode; motifs?: ReactNode }) => (
  <div className="relative isolate mb-9">
    <div className="max-w-[720px]">
      <Kicker className="mb-3.5">{kicker}</Kicker>
      <h1 className="mb-3.5 font-serif text-[clamp(36px,5vw,56px)] font-normal leading-[1.05] tracking-[-0.015em]">{title}</h1>
      {children && <p className="pretty font-serif text-[19px] text-ink2">{children}</p>}
    </div>
    {motifs}
  </div>
);

/** A short coloured bar above a section heading (a small hint of colour). */
export function SectionBar({ colour, className = "" }: { colour: string; className?: string }) {
  return <span aria-hidden="true" className={`section-bar mb-3 block ${className}`} style={{ background: colour }} />;
}

/** Pillar tint as a background that follows Quiet | Vibrant (softer in Quiet, a little stronger in Vibrant). */
export const tint = (p: { colour: string; tint: string }) => ({ "--t": p.tint, "--c": p.colour } as React.CSSProperties);

// The Best in Class mark (owner's logo, 30 Nov 2026; files in public/brand): an arch on a base of six
// bricks, one per pillar colour. Drawn inline so it stays crisp and needs no extra download.
const BRICKS = ["#3F7330", "#24506A", "#4B3A63", "#6E3157", "#9A3412", "#7A5A14"];

export function Mark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="8 6 48 54" width={size} height={size * 54 / 48} aria-hidden="true" focusable="false" className={className}>
      <path fill="#1B4332" fillRule="evenodd" d="M14 50V26a18 18 0 0 1 36 0v24zM24 50V26a8 8 0 0 1 16 0v24z" />
      {BRICKS.map((c, i) => <rect key={c} x={11 + i * 7} y={53} width={7} height={5} fill={c} />)}
    </svg>
  );
}

/** Mark + name (+ tagline). */
export function Logo({ tagline = false, size = 26, className = "" }: { tagline?: boolean; size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Mark size={size} />
      <span className="flex flex-col leading-none">
        <span className="whitespace-nowrap font-serif text-[19px] font-medium sm:text-[21px] tracking-[-0.01em] text-ink">Best in Class</span>
        {tagline && <span className="mt-1 font-serif text-[13px] italic text-muted">A civil medium</span>}
      </span>
    </span>
  );
}

// Faint single-line background motifs (docs/ARCHITECTURE.md §9: "make it pop", owner 28 Nov 2026).
// Two families: Stoic and classical (column, laurel, Greek key, arch, sundial, amphitheatre, quill)
// and digital-biological (cell, helix, neuron, circuit branch, heartbeat, orbits).
// Ink lines are very faint; one detail per motif is drawn in a pillar colour as a small accent.
// Purely decorative: hidden from screen readers, never placed behind reading text.
import type { ReactNode } from "react";
import { PILLARS, pillarOf, type PillarId } from "@/lib/content";

export type MotifName =
  | "column" | "laurel" | "arch" | "sundial" | "amphitheatre" | "quill"
  | "cell" | "helix" | "neuron" | "circuit" | "heartbeat" | "orbits" | "path";

const INK = "#18181B";
const INK_OPACITY = 0.11;
const ACCENT_OPACITY = 0.55;

type P = { a: string };

function Column({ a }: P) {
  return (
    <>
      <g>
        <path d="M56 186 H144 M62 178 H138 M68 171 H132" />
        <path d="M74 171 V64 M126 171 V64" />
        <path d="M84 166 V69 M94 166 V69 M106 166 V69 M116 166 V69" />
        <path d="M62 64 H138 M58 50 H142 V56 H58 Z" />
      </g>
      <g stroke={a} strokeOpacity={ACCENT_OPACITY}>
        <path d="M70 58 c-12 0 -16 9 -11 14 c5 5 13 2 12 -4 c-1 -4 -7 -4 -6 1" />
        <path d="M130 58 c12 0 16 9 11 14 c-5 5 -13 2 -12 -4 c1 -4 7 -4 6 1" />
      </g>
    </>
  );
}

function Laurel({ a }: P) {
  const leaves: ReactNode[] = [];
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const x = 40 + t * 120, y = 160 - Math.sin(t * Math.PI * 0.9) * 70 - t * 40;
    const ang = -60 + t * 70;
    [-1, 1].forEach((side) => leaves.push(
      <path key={`${i}${side}`} d="M0 0 q10 -9 22 -4 q-10 9 -22 4 Z"
        transform={`translate(${x} ${y}) rotate(${ang + side * 55}) scale(${0.8 + 0.25 * (1 - t)})`}
        stroke={i % 4 === 2 && side === 1 ? a : undefined} strokeOpacity={i % 4 === 2 && side === 1 ? ACCENT_OPACITY : undefined} />,
    ));
  }
  return (
    <>
      <path d="M34 168 Q100 140 164 64" />
      {leaves}
    </>
  );
}

function Arch({ a }: P) {
  const r1 = 60, r2 = 78, cx = 100, cy = 110;
  const rays = Array.from({ length: 11 }, (_, i) => {
    const th = Math.PI - (i * Math.PI) / 10;
    return `M${cx + r1 * Math.cos(th)} ${cy - r1 * Math.sin(th)} L${cx + r2 * Math.cos(th)} ${cy - r2 * Math.sin(th)}`;
  }).join(" ");
  return (
    <>
      <path d={`M${cx - r1} 186 V${cy} A${r1} ${r1} 0 0 1 ${cx + r1} ${cy} V186`} />
      <path d={`M${cx - r2} 186 V${cy} A${r2} ${r2} 0 0 1 ${cx + r2} ${cy} V186`} />
      <path d={rays} />
      <path d="M14 186 H186" />
      <path d={`M${cx - 7} ${cy - r2} L${cx - 5} ${cy - r1} H${cx + 5} L${cx + 7} ${cy - r2} Z`} stroke={a} strokeOpacity={ACCENT_OPACITY} />
    </>
  );
}

function Sundial({ a }: P) {
  const hours = Array.from({ length: 9 }, (_, i) => {
    const th = Math.PI * (0.1 + (i * 0.8) / 8);
    return `M100 120 L${100 + 70 * Math.cos(th)} ${120 - 70 * Math.sin(th) * 0.55}`;
  }).join(" ");
  return (
    <>
      <ellipse cx="100" cy="120" rx="80" ry="46" />
      <ellipse cx="100" cy="128" rx="80" ry="46" />
      <path d={hours} />
      <path d="M100 120 L100 62 L132 120" stroke={a} strokeOpacity={ACCENT_OPACITY} />
    </>
  );
}

function Amphitheatre({ a }: P) {
  const arcs = [40, 58, 76, 94].map((r, i) => (
    <path key={r} d={`M${100 - r} 170 A${r} ${r * 0.7} 0 0 1 ${100 + r} 170`} stroke={i === 1 ? a : undefined}
      strokeOpacity={i === 1 ? ACCENT_OPACITY : undefined} />
  ));
  return (
    <>
      {arcs}
      <path d="M100 104 V170 M54 130 L36 104 M146 130 L164 104" />
      <path d="M6 170 H194" />
    </>
  );
}

function Quill({ a }: P) {
  const barbs = Array.from({ length: 12 }, (_, i) => {
    const t = i / 11, x = 60 + t * 90, y = 170 - t * 140;
    return `M${x} ${y} l${-14 + t * 6} ${-6 - t * 4} M${x} ${y} l${10 - t * 4} ${10 + t * 2}`;
  }).join(" ");
  return (
    <>
      <path d="M56 178 C80 130 120 70 156 24" />
      <path d={barbs} />
      <path d="M50 190 L56 178 L62 184 Z" stroke={a} strokeOpacity={ACCENT_OPACITY} />
      <path d="M20 196 H180" />
    </>
  );
}

function Cell({ a }: P) {
  return (
    <>
      <path d="M100 22 C150 20 182 58 180 100 C178 146 146 180 100 178 C52 176 20 144 22 98 C24 54 56 24 100 22 Z" />
      <path d="M100 30 C144 30 172 62 171 100 C170 140 142 170 100 169 C58 168 30 140 31 99 C32 60 60 30 100 30 Z" />
      <circle cx="96" cy="94" r="26" stroke={a} strokeOpacity={ACCENT_OPACITY} />
      <circle cx="102" cy="90" r="7" />
      <rect x="128" y="120" width="26" height="11" rx="5.5" transform="rotate(-24 141 125)" />
      <path d="M132 127 q4 -6 8 0 t8 0" transform="rotate(-24 141 125)" />
      <ellipse cx="60" cy="130" rx="9" ry="5" />
      <circle cx="140" cy="66" r="4" /><circle cx="56" cy="70" r="3" /><circle cx="112" cy="150" r="3" />
    </>
  );
}

function Helix({ a }: P) {
  const pts = (phase: number) => Array.from({ length: 41 }, (_, i) => {
    const y = 10 + i * 4.5;
    return `${i ? "L" : "M"}${100 + 34 * Math.sin(i * 0.32 + phase)} ${y}`;
  }).join(" ");
  const rungs = Array.from({ length: 13 }, (_, k) => {
    const i = k * 3 + 1, y = 10 + i * 4.5;
    return { d: `M${100 + 34 * Math.sin(i * 0.32)} ${y} L${100 + 34 * Math.sin(i * 0.32 + Math.PI)} ${y}`, k };
  });
  return (
    <>
      <path d={pts(0)} />
      <path d={pts(Math.PI)} />
      {rungs.map((r) => <path key={r.k} d={r.d} stroke={r.k % 4 === 1 ? a : undefined} strokeOpacity={r.k % 4 === 1 ? ACCENT_OPACITY : undefined} />)}
    </>
  );
}

function Neuron({ a }: P) {
  return (
    <>
      <path d="M62 78 C54 70 50 60 52 46 M62 78 C48 76 36 82 24 78 M64 96 C52 104 44 118 30 122 M70 70 C72 56 82 48 84 34 M52 46 L44 36 M52 46 L58 34 M24 78 L14 70 M30 122 L18 128" />
      <circle cx="68" cy="86" r="14" stroke={a} strokeOpacity={ACCENT_OPACITY} />
      <path d="M80 94 C104 108 120 124 140 150" />
      {[0, 1, 2].map((i) => <ellipse key={i} cx={94 + i * 16} cy={103 + i * 13} rx="7" ry="3.5" transform={`rotate(38 ${94 + i * 16} ${103 + i * 13})`} />)}
      <path d="M140 150 L156 156 M140 150 L150 168 M140 150 L162 146 M156 156 l6 6 M150 168 l2 8 M162 146 l8 0" />
    </>
  );
}

function Circuit({ a }: P) {
  return (
    <>
      <path d="M100 190 C100 160 96 140 100 120 C104 100 92 84 100 64" />
      <path d="M100 120 C80 112 70 100 58 100 H34 M100 96 C118 90 126 80 140 80 V48 M100 64 V30 H128 M58 100 V128 H40 M140 80 H168" />
      {[[34, 100], [128, 30], [40, 128], [168, 80]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4" />)}
      <circle cx="140" cy="48" r="4" stroke={a} strokeOpacity={ACCENT_OPACITY} />
    </>
  );
}

function Heartbeat({ a }: P) {
  return (
    <>
      <path d="M6 110 H62 L72 96 L80 110 H92 L102 50 L114 160 L124 110 H140 L148 100 L156 110 H194" stroke={a} strokeOpacity={ACCENT_OPACITY} />
      <path d="M6 130 H194 M6 90 H194" strokeDasharray="2 6" />
    </>
  );
}

function Orbits({ a }: P) {
  return (
    <>
      <ellipse cx="100" cy="100" rx="84" ry="30" transform="rotate(-20 100 100)" />
      <ellipse cx="100" cy="100" rx="60" ry="22" transform="rotate(30 100 100)" />
      <circle cx="100" cy="100" r="9" />
      <circle cx="176" cy="74" r="4" stroke={a} strokeOpacity={ACCENT_OPACITY} />
      <path d="M30 40 L58 28 L76 46 L64 62 M140 150 L164 168 L184 156" />
      {[[30, 40], [58, 28], [76, 46], [64, 62], [140, 150], [164, 168], [184, 156]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.8" />)}
    </>
  );
}

/** A winding path from a cell (left) to a column (right): the Join page's journey. */
function Path({ a }: P) {
  return (
    <>
      <path d="M8 150 C50 150 50 60 100 70 C150 80 140 160 192 120" strokeDasharray="3 5" />
      <circle cx="14" cy="150" r="10" /><circle cx="14" cy="150" r="4" stroke={a} strokeOpacity={ACCENT_OPACITY} />
      <path d="M178 120 V80 M192 120 V80 M174 80 H196 M172 74 H198 M174 124 H196" />
    </>
  );
}

const DRAW: Record<MotifName, (p: P) => ReactNode> = {
  column: Column, laurel: Laurel, arch: Arch, sundial: Sundial, amphitheatre: Amphitheatre, quill: Quill,
  cell: Cell, helix: Helix, neuron: Neuron, circuit: Circuit, heartbeat: Heartbeat, orbits: Orbits, path: Path,
};

export function Motif({ name, accent = "body", className = "", style, strength = 1, background = true }: {
  name: MotifName; accent?: PillarId; className?: string; style?: React.CSSProperties; strength?: number;
  /** Background decoration (hidden in Quiet). False for a drawing that is a card's picture. */ background?: boolean;
}) {
  const Draw = DRAW[name];
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false" className={`${background ? "motif " : ""}pointer-events-none select-none ${className}`} style={style}
      fill="none" stroke={INK} strokeOpacity={INK_OPACITY * strength} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round">
      <Draw a={pillarOf(accent).colour} />
    </svg>
  );
}

/** Two motifs set into the right-hand margin of a page header. Shown from laptop width up, never behind text. */
export function HeroMotifs({ a, b, accentA = "body", accentB = "philosophy" }: {
  a: MotifName; b: MotifName; accentA?: PillarId; accentB?: PillarId;
}) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute right-0 top-0 -z-10 hidden h-full w-[32%] max-w-[420px] overflow-hidden lg:block">
      <Motif name={a} accent={accentA} className="absolute right-[48%] top-0 h-44 w-44" />
      <Motif name={b} accent={accentB} className="absolute right-0 top-8 h-44 w-44" />
    </div>
  );
}

/** Each pillar's own motif. */
export const PILLAR_MOTIF: Record<PillarId, MotifName> = {
  body: "cell", medicine: "heartbeat", psychology: "neuron", philosophy: "column", history: "arch", frontier: "orbits",
};

/** A Greek key band with a tiny accent in each pillar colour, for the top of the footer. */
export function GreekKey({ className = "", keep = false }: { className?: string; /** Show in Quiet mode too (a divider, not decoration). */ keep?: boolean }) {
  const units = 60;
  return (
    <svg aria-hidden="true" focusable="false" viewBox={`0 0 ${units * 22} 20`} preserveAspectRatio="xMinYMid slice"
      className={`${keep ? "" : "motif "}pointer-events-none block h-4 w-full ${className}`} fill="none" strokeWidth={1.2} strokeLinecap="square">
      {Array.from({ length: units }, (_, i) => {
        const x = i * 22;
        const accent = i % 10 === 4 ? PILLARS[(i / 10) % 6 | 0].colour : null;
        return (
          <path key={i} d={`M${x} 18 V2 H${x + 16} V14 H${x + 6} V8 H${x + 11} M${x} 18 H${x + 22}`}
            stroke={accent ?? INK} strokeOpacity={accent ? ACCENT_OPACITY : INK_OPACITY} />
        );
      })}
    </svg>
  );
}

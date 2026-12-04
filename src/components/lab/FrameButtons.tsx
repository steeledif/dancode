"use client";
// A big button per draft frame (colour + its number on the scale, never colour alone), plus the extras.
import { FRAMES, type FrameId } from "@/lib/reading";
import { SHELF } from "@/lib/cm-data";

export function FrameButtons({ onPick, picked, extras = true }: { onPick: (f: FrameId | "none" | "unsure") => void; picked?: string | null; extras?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {FRAMES.map((f) => (
        <button key={f.id} type="button" onClick={() => onPick(f.id)} aria-pressed={picked === f.id} data-testid={`pick-${f.id}`}
          className="flex min-h-12 items-center gap-2 border px-3 text-left text-[15px] font-medium text-ink hover:bg-hover aria-pressed:text-paper"
          style={{ borderColor: SHELF[f.id].colour, ...(picked === f.id ? { background: SHELF[f.id].colour } : {}) }}>
          <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] text-paper" style={{ background: SHELF[f.id].colour }}>{f.rung}</span>
          {f.name}
        </button>
      ))}
      {extras && <>
        <button type="button" onClick={() => onPick("none")} aria-pressed={picked === "none"} data-testid="pick-none"
          className="col-span-1 min-h-12 border border-dashed border-ink px-3 text-[15px] text-ink hover:bg-hover aria-pressed:bg-ink aria-pressed:text-paper sm:col-span-2">None of these fit</button>
        <button type="button" onClick={() => onPick("unsure")} aria-pressed={picked === "unsure"} data-testid="pick-unsure"
          className="col-span-1 min-h-12 border border-line px-3 text-[15px] text-ink2 hover:bg-hover aria-pressed:bg-ink aria-pressed:text-paper sm:col-span-2">Not sure</button>
      </>}
    </div>
  );
}

/** How others sorted it: one bar per frame, biggest first. */
export function Spread({ spread, mine }: { spread: Partial<Record<FrameId, number>>; mine?: string | null }) {
  const rows = (Object.entries(spread) as [FrameId, number][]).sort((a, b) => b[1] - a[1]);
  return (
    <ul className="space-y-2" data-testid="lab-spread">
      {rows.map(([f, n]) => {
        const fr = FRAMES.find((x) => x.id === f)!;
        return (
          <li key={f} className="grid grid-cols-[7.5rem_1fr_3rem] items-center gap-2 text-[14px]">
            <span className="text-ink">{fr.name}{mine === f ? <span className="text-muted"> (you)</span> : null}</span>
            <span className="h-3 bg-line"><span className="block h-3" style={{ width: `${n}%`, background: SHELF[f].colour }} /></span>
            <span className="text-right tabular-nums text-ink2">{n}%</span>
          </li>
        );
      })}
    </ul>
  );
}

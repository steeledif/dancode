"use client";
// One player frame for every video (docs/ARCHITECTURE.md §6.1). In this build the video itself is a
// striped stand-in that keeps time, so the page behaves as it will with real video.
// Nothing plays until it's pressed, and nothing plays next.
import type { MouseEvent } from "react";
import { btn } from "./ui";

export type Mode = "intro" | "full";
export const clock = (sec: number) => {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return (h ? h + ":" + String(m).padStart(2, "0") : String(m).padStart(2, "0")) + ":" + String(r).padStart(2, "0");
};

export default function Player({ title, mins, doorway, mode, setMode, t, setT, playing, setPlaying, credit, prompt, onWrite, onMark, fullLabel = "Full Lecture" }: {
  title: string; mins: number; doorway: [number, number]; mode: Mode; setMode: (m: Mode) => void;
  t: number; setT: (t: number) => void; playing: boolean; setPlaying: (p: boolean) => void;
  credit?: { channel: string; platform: string }; prompt: string; onWrite: () => void; onMark: () => void; fullLabel?: string;
}) {
  const [a, b] = mode === "intro" ? doorway : [0, mins * 60];
  const len = b - a;
  const pos = Math.min(len, Math.max(0, t - a));
  const finished = pos >= len;
  const toggle = () => (finished ? (setT(a), setPlaying(true)) : setPlaying(!playing));
  const scrub = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setT(a + Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * len);
  };
  const switchTo = (m: Mode) => { setMode(m); setPlaying(false); setT(m === "intro" ? doorway[0] : 0); };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex self-start rounded-[2px] border border-line" role="group" aria-label="Length">
        {(["intro", "full"] as Mode[]).map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => switchTo(m)}
            className={`min-h-10 px-4 text-[13px] font-medium ${mode === m ? "bg-ink text-paper" : "text-ink hover:bg-hover"}`}>
            {m === "intro" ? "3-Min Intro" : `${fullLabel} · ${mins} min`}
          </button>
        ))}
      </div>

      <div className="stripes relative aspect-video overflow-hidden">
        <div className="absolute bottom-4 left-4 right-4 font-mono text-xs text-[#8e8c84]">
          {(mode === "intro" ? "3-min intro" : "full video") + " — " + title.toLowerCase()}
        </div>
        {credit && !playing && pos === 0 && (
          <div className="absolute left-4 top-4 max-w-[80%] bg-paper px-2.5 py-1.5 text-[11px] text-ink">
            Plays through {credit.platform}’s own player · nothing loads until you press play
          </div>
        )}
        {!playing && !finished && (
          <button type="button" onClick={toggle} aria-label="Play" className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full border-[1.5px] border-paper pl-1.5 text-2xl text-paper" aria-hidden="true">▶</span>
          </button>
        )}
        {playing && (
          <button type="button" onClick={toggle} aria-label="Pause" className="absolute inset-0 flex items-start justify-end p-4">
            <span className="font-mono text-xs text-green-pale">● playing</span>
          </button>
        )}
        {finished && (
          <div className="absolute inset-0 flex items-center justify-center bg-ink/75 p-4 sm:p-6">
            <div className="flex max-w-[520px] flex-col gap-4 bg-paper p-5 sm:p-8">
              <div className="kicker !text-sienna">Before anything else</div>
              <div className="pretty font-serif text-[clamp(18px,2.4vw,26px)] leading-snug">{prompt}</div>
              <div className="flex flex-wrap gap-3">
                <button type="button" className={btn.primary} onClick={onWrite}>Write about it</button>
                <button type="button" className={btn.outline} onClick={() => { setT(a); setPlaying(true); }}>Watch again</button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="button" onClick={toggle} className="min-h-10 min-w-20 rounded-[2px] border border-ink px-3 text-[13px] font-medium">
          {finished ? "Replay" : playing ? "Pause" : "Play"}
        </button>
        <div onClick={scrub} role="slider" tabIndex={0} aria-label="Position" aria-valuemin={0} aria-valuemax={Math.round(len)}
          aria-valuenow={Math.round(pos)} aria-valuetext={clock(pos)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") setT(Math.min(b, t + 10));
            if (e.key === "ArrowLeft") setT(Math.max(a, t - 10));
          }}
          className="flex h-10 min-w-32 flex-1 cursor-pointer items-center">
          <div className="relative h-[3px] flex-1 bg-line"><div className="absolute inset-y-0 left-0 bg-green" style={{ width: `${(pos / len) * 100}%` }} /></div>
        </div>
        <span className="min-w-24 text-right text-[13px] tabular-nums text-muted">{clock(pos)} / {clock(len)}</span>
        <button type="button" onClick={onMark} className="min-h-10 rounded-[2px] border border-line px-3 text-[13px] hover:border-ink">
          Mark this moment
        </button>
      </div>
    </div>
  );
}

"use client";
// One player frame for every video (docs/ARCHITECTURE.md §6.1). In this build the video itself is a
// striped stand-in that keeps time, so the page behaves as it will with real video.
// Nothing plays until it's pressed. The one exception (owner, 30 Nov 2026): when the 3-minute intro ends,
// it moves on into its own full video after a 5-second notice that can be cancelled ("Stay here").
// Only one video plays at a time anywhere on the site.
import { count } from "@/lib/counter";
import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { revealFile, useBench } from "@/lib/bench";
import { useSiteMode } from "./ModeSwitch";
import { btn } from "./ui";

export type Mode = "intro" | "full";
export const clock = (sec: number) => {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return (h ? h + ":" + String(m).padStart(2, "0") : String(m).padStart(2, "0")) + ":" + String(r).padStart(2, "0");
};
const COUNTDOWN = 5;

export default function Player({ title, mins, doorway, mode, setMode, t, setT, playing, setPlaying, credit, prompt, onWrite, onMark, fullLabel = "Full Lecture", clip = false, compact = false, tiny = false, track }: {
  title: string; mins: number; doorway: [number, number]; mode: Mode; setMode: (m: Mode) => void;
  t: number; setT: (t: number) => void; playing: boolean; setPlaying: (p: boolean) => void;
  credit?: { channel: string; platform: string }; prompt: string; onWrite: () => void; onMark: () => void; fullLabel?: string;
  /** A short clip (for example around a note's moment): no switch, no moving on, no prompt. */ clip?: boolean;
  compact?: boolean;
  /** Everything inside the picture itself, to fill a fixed-size tile (lists in Vibe). */ tiny?: boolean;
  /** For the owner's anonymous Numbers: what this video is (src/lib/counter.ts). */ track?: { item: string; pillar?: string; kind: string };
}) {
  const uid = useId();
  const [a, b] = mode === "intro" || clip ? doorway : [0, mins * 60];
  const len = b - a;
  const pos = Math.min(len, Math.max(0, t - a));
  const finished = pos >= len;
  const [left, setLeft] = useState<number | null>(null);
  const [stayed, setStayed] = useState(false);

  // Anonymous counting (owner's Numbers): started, finished, and seconds watched.
  const counted = useRef<Record<string, boolean>>({});
  const since = useRef<number | null>(null);
  useEffect(() => {
    if (!track || clip) return;
    const d = { item: track.item, pillar: track.pillar, kind: `${track.kind}:${mode}` };
    if (playing) {
      if (!counted.current["s" + mode]) { counted.current["s" + mode] = true; count("video_start", d); }
      since.current = Date.now();
      return () => { if (since.current) { count("watch", { ...d, seconds: Math.round((Date.now() - since.current) / 1000) }); since.current = null; } };
    }
  }, [playing, mode]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (track && !clip && finished && counted.current["s" + mode] && !counted.current["f" + mode]) { counted.current["f" + mode] = true; count("video_finish", { item: track.item, pillar: track.pillar, kind: `${track.kind}:${mode}` }); }
  }, [finished, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  // Only one video plays at a time: starting this one pauses any other.
  useEffect(() => {
    if (playing) window.dispatchEvent(new CustomEvent("bic-play", { detail: uid }));
  }, [playing, uid]);
  useEffect(() => {
    const stop = (e: Event) => { if ((e as CustomEvent).detail !== uid) setPlaying(false); };
    window.addEventListener("bic-play", stop);
    return () => window.removeEventListener("bic-play", stop);
  }, [uid, setPlaying]);

  // The intro moves on into the full video.
  const toFull = () => {
    setLeft(null); setStayed(false); setMode("full");
    setT(doorway[0] === 0 ? doorway[1] : 0); // from the opening: carry straight on; from the middle: start at the beginning
    setPlaying(true);
  };
  const introOver = !clip && mode === "intro" && finished;
  useEffect(() => {
    if (!introOver) { setLeft(null); return; }
    if (stayed) return;
    setLeft(COUNTDOWN);
    const iv = window.setInterval(() => setLeft((x) => (x === null ? null : x - 1)), 1000);
    return () => window.clearInterval(iv);
  }, [introOver, stayed]);
  useEffect(() => { if (left === 0) toFull(); }); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!introOver) setStayed(false); }, [introOver]);

  // The logo reveal (owner, 3 Dec 2026): before a video starts from the beginning, once per video and length on this
  // page. Full before full lectures and classes, short before Doorways; Skip always; silent in Quiet mode.
  const { reveal } = useBench();
  const [quietMode] = useSiteMode();
  const [ident, setIdent] = useState<null | "full" | "short">(null);
  const [identSeen, setIdentSeen] = useState<Record<string, boolean>>({});
  const identVideo = useRef<HTMLVideoElement>(null);
  const wantsIdent = !clip && !tiny && pos === 0 && !identSeen[mode] && (mode === "intro" ? reveal.on && reveal.doorways : reveal.on);
  const identDone = () => { setIdentSeen((x) => ({ ...x, [mode]: true })); setIdent(null); setPlaying(true); };
  useEffect(() => { if (identVideo.current) identVideo.current.volume = reveal.volume; }, [ident, reveal.volume]);
  useEffect(() => { if (ident) window.dispatchEvent(new CustomEvent("bic-play", { detail: uid })); }, [ident, uid]);
  const toggle = () => {
    if (!playing && !finished && wantsIdent) { setIdent(mode === "intro" ? "short" : "full"); return; }
    return finished ? (setT(a), setPlaying(true)) : setPlaying(!playing);
  };
  const scrub = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setT(a + Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * len);
  };
  const switchTo = (m: Mode) => { setMode(m); setPlaying(false); setT(m === "intro" ? doorway[0] : 0); };

  if (tiny) {
    return (
      <div className="stripes relative h-full w-full overflow-hidden">
        <div className="absolute left-2 top-2 z-10 flex" role="group" aria-label="Length">
          {(["intro", "full"] as Mode[]).map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => switchTo(m)}
              className={`min-h-7 px-2 text-[10px] font-medium ${mode === m ? "bg-paper text-ink" : "bg-ink/60 text-paper hover:bg-ink"}`}>{m === "intro" ? "3-Min" : "Full"}</button>
          ))}
        </div>
        {!introOver && !(finished && mode === "full") && (
          <button type="button" onClick={toggle} aria-label={playing ? "Pause" : `Play ${title}`} className="absolute inset-0 flex items-center justify-center">
            {playing ? <span className="absolute right-2 top-2 font-mono text-[10px] text-green-pale">● playing</span>
              : <span className="flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-paper pl-1 text-paper" aria-hidden="true">▶</span>}
          </button>
        )}
        {introOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-ink/75 p-2 text-center text-[11px] text-paper" aria-live="polite">
            {left !== null && !stayed ? <>{fullLabel} in {left}s
              <span className="flex gap-2"><button type="button" className="min-h-8 bg-paper px-2 text-ink" onClick={() => { setStayed(true); setLeft(null); }}>Stay here</button><button type="button" className="min-h-8 border border-paper px-2" onClick={toFull}>Go now</button></span></>
              : <button type="button" className="min-h-8 bg-paper px-2 text-ink" onClick={toFull}>Play the {fullLabel.toLowerCase()}</button>}
          </div>
        )}
        {finished && mode === "full" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-ink/75 p-3 text-center text-paper">
            <span className="line-clamp-2 font-serif text-[13px] italic">{prompt}</span>
            <button type="button" className="min-h-8 bg-paper px-2 text-[11px] text-ink" onClick={onWrite}>Write about it</button>
          </div>
        )}
        <span className="pointer-events-none absolute bottom-2 right-2 bg-ink/60 px-1.5 text-[10px] tabular-nums text-paper">{clock(pos)} / {clock(len)}</span>
        <div onClick={scrub} role="slider" tabIndex={0} aria-label="Position" aria-valuemin={0} aria-valuemax={Math.round(len)} aria-valuenow={Math.round(pos)} aria-valuetext={clock(pos)}
          className="absolute inset-x-0 bottom-0 h-1.5 cursor-pointer bg-paper/20"><div className="h-full bg-green-pale" style={{ width: `${(pos / len) * 100}%` }} /></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="stripes relative aspect-video overflow-hidden">
        {ident && (
          <div className="absolute inset-0 z-30 bg-paper">
            <video ref={identVideo} src={revealFile(reveal.sound, ident === "short")} autoPlay playsInline muted={quietMode === "quiet" || ident === "short"} onEnded={identDone} onError={identDone}
              className="h-full w-full object-contain" aria-label="Best in Class" />
            <button type="button" onClick={identDone} className="absolute bottom-3 right-3 min-h-9 border border-line bg-card px-3 text-xs font-medium text-ink hover:border-ink">Skip ›</button>
          </div>
        )}
        {/* The length switch sits inside the picture, as on the Classes tiles (owner, 30 Nov 2026). */}
        {!clip && (
          <div className="absolute left-3 top-3 z-20 flex sm:left-4 sm:top-4" role="group" aria-label="Length">
            {(["intro", "full"] as Mode[]).map((m) => (
              <button key={m} type="button" aria-pressed={mode === m} onClick={() => switchTo(m)}
                className={`min-h-9 whitespace-nowrap font-medium ${compact ? "px-2.5 text-xs" : "px-3 text-xs sm:min-h-10 sm:px-4 sm:text-[13px]"} ${mode === m ? "bg-paper text-ink" : "bg-ink/60 text-paper hover:bg-ink"}`}>
                {compact ? (m === "intro" ? "3-Min" : "Full") : m === "intro" ? "3-Min Intro" : `${fullLabel} · ${mins} min`}
              </button>
            ))}
          </div>
        )}
        <div className="absolute bottom-4 left-4 right-28 truncate font-mono text-xs text-[#8e8c84]">
          {(clip ? `clip ${clock(doorway[0])}–${clock(doorway[1])}` : mode === "intro" ? "3-min intro" : "full video") + " — " + title.toLowerCase()}
        </div>
        {credit && !playing && pos === 0 && (
          <div className="absolute left-3 top-14 max-w-[80%] bg-paper/90 px-2.5 py-1.5 text-[11px] text-ink sm:left-4 sm:top-16">
            Plays through {credit.platform}’s own player · nothing loads until you press play
          </div>
        )}
        {!playing && !finished && (
          <button type="button" onClick={toggle} aria-label={`Play ${title}`} className="absolute inset-0 flex items-center justify-center">
            <span className={`flex items-center justify-center rounded-full border-[1.5px] border-paper pl-1.5 text-paper ${compact ? "h-14 w-14 text-lg" : "h-20 w-20 text-2xl"}`} aria-hidden="true">▶</span>
          </button>
        )}
        {playing && (
          <button type="button" onClick={toggle} aria-label="Pause" className="absolute inset-0 flex items-end justify-end p-4">
            <span className="font-mono text-xs text-green-pale">● playing</span>
          </button>
        )}
        {introOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-ink/70 p-4" aria-live="polite">
            <div className="flex max-w-[420px] flex-col items-center gap-3 bg-paper px-5 py-4 text-center">
              {left !== null && !stayed ? (
                <>
                  <div className="text-sm">Continuing to the {fullLabel.toLowerCase()} in <strong className="tabular-nums">{left}</strong> second{left === 1 ? "" : "s"}</div>
                  <div className="flex gap-3">
                    <button type="button" className={btn.outline} onClick={() => { setStayed(true); setLeft(null); }}>Stay here</button>
                    <button type="button" className={btn.primary} onClick={toFull}>Go now</button>
                  </div>
                </>
              ) : (
                <>
                  <div className="text-sm">That was the 3-minute intro.</div>
                  <div className="flex flex-wrap justify-center gap-3">
                    <button type="button" className={btn.primary} onClick={toFull}>Play the {fullLabel.toLowerCase()}</button>
                    <button type="button" className={btn.outline} onClick={() => { setT(a); setPlaying(true); setStayed(false); }}>Watch the intro again</button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
        {finished && !introOver && !clip && (
          <div className="absolute inset-0 flex items-center justify-center bg-ink/75 p-4 sm:p-6">
            <div className={`flex max-w-[520px] flex-col gap-4 bg-paper ${compact ? "p-4" : "p-5 sm:p-8"}`}>
              <div className="kicker !text-sienna">Before anything else</div>
              <div className={`pretty font-serif leading-snug ${compact ? "text-lg" : "text-[clamp(18px,2.4vw,26px)]"}`}>{prompt}</div>
              <div className="flex flex-wrap gap-3">
                <button type="button" className={btn.primary} onClick={onWrite}>Write about it</button>
                <button type="button" className={btn.outline} onClick={() => { setT(a); setPlaying(true); }}>Watch again</button>
              </div>
            </div>
          </div>
        )}
        {finished && clip && (
          <button type="button" onClick={() => { setT(a); setPlaying(true); }} className="absolute inset-0 flex items-center justify-center bg-ink/50 text-sm text-paper">Replay the clip</button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="button" onClick={toggle} className="min-h-10 min-w-20 rounded-[2px] border border-ink bg-card px-3 text-[13px] font-medium">
          {finished ? "Replay" : playing ? "Pause" : "Play"}
        </button>
        <div onClick={scrub} role="slider" tabIndex={0} aria-label="Position" aria-valuemin={0} aria-valuemax={Math.round(len)}
          aria-valuenow={Math.round(pos)} aria-valuetext={clock(pos)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") setT(Math.min(b, t + 10));
            if (e.key === "ArrowLeft") setT(Math.max(a, t - 10));
          }}
          className="flex h-10 min-w-24 flex-1 cursor-pointer items-center">
          <div className="relative h-[3px] flex-1 bg-line"><div className="absolute inset-y-0 left-0 bg-green" style={{ width: `${(pos / len) * 100}%` }} /></div>
        </div>
        <span className="min-w-20 text-right text-[13px] tabular-nums text-muted">{clock(pos)} / {clock(len)}</span>
        {!clip && !compact && (
          <button type="button" onClick={onMark} className="min-h-10 rounded-[2px] border border-line bg-card px-3 text-[13px] hover:border-ink">
            Mark this moment
          </button>
        )}
      </div>
    </div>
  );
}

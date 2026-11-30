"use client";
// Quiet | Vibrant: one site-wide switch, remembered on this device (saved to the account once accounts exist).
import { useEffect, useState } from "react";

export type SiteMode = "quiet" | "vibrant";
const KEY = "bic-mode";

export function useSiteMode(): [SiteMode, (m: SiteMode) => void] {
  const [mode, setMode] = useState<SiteMode>("quiet");
  useEffect(() => {
    setMode((document.documentElement.dataset.mode as SiteMode) || "quiet");
    const on = () => setMode((document.documentElement.dataset.mode as SiteMode) || "quiet");
    window.addEventListener("bic-mode", on);
    return () => window.removeEventListener("bic-mode", on);
  }, []);
  const set = (m: SiteMode) => {
    document.documentElement.dataset.mode = m;
    try { localStorage.setItem(KEY, m); } catch { /* remembered for this visit only */ }
    window.dispatchEvent(new Event("bic-mode"));
  };
  return [mode, set];
}

/** What the two settings are called on screen (one place to rename them). */
export const NAMES: Record<SiteMode, string> = { quiet: "Quiet", vibrant: "Vibe" };
const WHAT = `${NAMES.quiet}: fewer pictures, no movement, softer colour. ${NAMES.vibrant}: videos in place, pictures, background drawings and gentle movement.`;

/** Small icon switch for the header. */
export function ModeIcon() {
  const [mode, set] = useSiteMode();
  const next = mode === "quiet" ? "vibrant" : "quiet";
  return (
    <button type="button" onClick={() => set(next)} title={`${NAMES[mode]} · switch to ${NAMES[next]}. ${WHAT}`}
      aria-label={`Display: ${NAMES[mode]}. Switch to ${NAMES[next]}.`}
      className="flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-hover hover:text-ink">
      {mode === "quiet" ? (
        <svg width="17" height="17" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M13 9.5A5.5 5.5 0 0 1 6.5 3a5.5 5.5 0 1 0 6.5 6.5z" /></svg>
      ) : (
        <svg width="17" height="17" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><circle cx="8" cy="8" r="3" /><path d="M8 1.5v1.8M8 12.7v1.8M1.5 8h1.8M12.7 8h1.8M3.4 3.4l1.3 1.3M11.3 11.3l1.3 1.3M3.4 12.6l1.3-1.3M11.3 4.7l1.3-1.3" /></svg>
      )}
    </button>
  );
}

/** The labelled switch, for My Studio. */
export function ModeSwitch() {
  const [mode, set] = useSiteMode();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm font-medium">Display</span>
      <div className="flex rounded-[2px] border border-line" role="group" aria-label="Display">
        {(["quiet", "vibrant"] as SiteMode[]).map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => set(m)}
            className={`min-h-10 px-4 text-[13px] font-medium ${mode === m ? "bg-ink text-paper" : "text-ink hover:bg-hover"}`}>{NAMES[m]}</button>
        ))}
      </div>
      <span className="max-w-md text-xs text-muted">{WHAT}</span>
    </div>
  );
}

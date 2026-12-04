"use client";
// "Get the app" (owner, 4 Dec 2026): a quiet way to add Best in Class to the home screen. Android and desktop Chrome
// get the browser's own install box; iPhones get the two taps (Share, then Add to Home Screen). It disappears when the
// site is opened from the icon, when the browser says it was installed, or when the person says "I've added it" or
// "Don't show this again". Kept in this browser until accounts exist, then on the account. No pop-ups.
import { count } from "@/lib/counter";
import { useEffect, useState } from "react";
import { Mark } from "./Logo";
import { btn } from "./ui";

const KEY = "bic-app-v1";
type Stored = { state: "added" | "dismissed"; at: string };
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
let deferred: InstallEvent | null = null;
const listeners = new Set<() => void>();
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e as InstallEvent; listeners.forEach((f) => f()); });
  window.addEventListener("appinstalled", () => { save("added"); deferred = null; listeners.forEach((f) => f()); });
}
function save(state: Stored["state"]) {
  if (state === "added") count("app_installed"); try { localStorage.setItem(KEY, JSON.stringify({ state, at: new Date().toISOString().slice(0, 10) })); } catch { /* fine */ } listeners.forEach((f) => f()); }
function read(): Stored | null { try { const r = localStorage.getItem(KEY); return r ? JSON.parse(r) : null; } catch { return null; } }

export type AppState = { ready: boolean; standalone: boolean; stored: Stored | null; canPrompt: boolean; ios: boolean; phone: boolean };
export function useApp() {
  const [s, setS] = useState<AppState>({ ready: false, standalone: false, stored: null, canPrompt: false, ios: false, phone: false });
  useEffect(() => {
    const check = () => {
      const ua = navigator.userAgent;
      const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
      const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
      setS({ ready: true, standalone, stored: read(), canPrompt: !!deferred, ios, phone: ios || /Android|Mobile/.test(ua) });
    };
    check(); listeners.add(check);
    return () => { listeners.delete(check); };
  }, []);
  /** Show the offer? Not when opened from the icon, already added or turned off, or on a computer that can't install. */
  const show = s.ready && !s.standalone && !s.stored && (s.canPrompt || s.phone);
  return { ...s, show, added: s.standalone || s.stored?.state === "added" };
}

function IosSteps() {
  return (
    <ol className="flex flex-col gap-2 text-[14px] text-ink2">
      <li className="flex items-center gap-2"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-wash text-xs font-medium text-green">1</span>
        <span>Tap Share <svg width="16" height="18" viewBox="0 0 16 18" aria-label="the Share icon" className="inline text-[#0a6cff]"><path d="M8 1v10M4.5 4.5 8 1l3.5 3.5M3 8H1.5v9h13V8H13" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg> at the bottom of Safari.</span></li>
      <li className="flex items-center gap-2"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-wash text-xs font-medium text-green">2</span>
        <span>Choose <strong className="font-medium">Add to Home Screen</strong>, then <strong className="font-medium">Add</strong>.</span></li>
    </ol>
  );
}

/** The offer itself: the card for My Studio, or a line for the footer that opens the same card. */
export default function GetApp({ variant }: { variant: "card" | "footer" }) {
  const a = useApp();
  const [open, setOpen] = useState(false);
  if (!a.show) return variant === "footer" && a.added ? <span className="text-sm text-muted">On your home screen ✓</span> : null;

  const install = async () => {
    if (deferred) { await deferred.prompt(); const c = await deferred.userChoice; if (c.outcome === "accepted") save("added"); deferred = null; return; }
    setOpen(true);
  };
  const panel = (
    <div className="flex flex-col gap-3">
      {a.ios ? <IosSteps /> : !a.canPrompt && <p className="text-[14px] text-ink2">Open your browser’s menu (⋮) and choose <strong className="font-medium">Add to Home screen</strong> or <strong className="font-medium">Install app</strong>.</p>}
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        <button type="button" className={`${btn.quiet} text-[13px]`} data-testid="app-added" onClick={() => save("added")}>I’ve added it</button>
        <button type="button" className={`${btn.quiet} text-[13px]`} data-testid="app-dismiss" onClick={() => save("dismissed")}>Don’t show this again</button>
      </div>
    </div>
  );

  if (variant === "footer") return (
    <span className="flex flex-col items-start gap-2">
      <button type="button" className="text-left text-green hover:text-ink" data-testid="app-footer" onClick={install}>Get the app</button>
      {open && <div className="max-w-xs border border-line bg-card p-4">{panel}</div>}
    </span>
  );
  return (
    <section className="mb-8 flex flex-col gap-4 border border-line bg-card p-5 sm:flex-row sm:items-start" data-testid="app-card" aria-labelledby="app-h">
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[14px] border border-line bg-paper shadow-sm"><Mark size={30} /></span>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div>
          <h2 id="app-h" className="font-serif text-xl font-normal">Keep your Studio one tap away</h2>
          <p className="mt-1 text-[14px] text-ink2">Add Best in Class to your home screen. It opens full screen like an app, with nothing to download from a store.</p>
        </div>
        {a.canPrompt && !open ? <div className="flex flex-wrap items-center gap-4"><button type="button" className={btn.primary} data-testid="app-install" onClick={install}>Add to home screen</button>
          <button type="button" className={`${btn.quiet} text-[13px]`} data-testid="app-dismiss" onClick={() => save("dismissed")}>Not now</button></div> : panel}
      </div>
    </section>
  );
}

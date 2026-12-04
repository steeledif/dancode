"use client";
// "Get the app" (owner, 4 Dec 2026). On a phone: add Best in Class to the home screen (Android gets the browser's own
// install box, iPhone the two taps). On a computer (owner: "send the link to the phone"): a QR code to scan with the
// phone's camera, "Email me the link" (opens the person's own email app) and "Copy the link", all with no outside
// service; the QR code is drawn on the page. The link lands on /app?install=1, which opens the install steps. Installing
// on the computer itself stays as a small extra. The offer disappears when opened from the icon, when the browser says it
// was installed, or after "I've added it" / "Don't show this again". Kept in this browser until accounts exist.
import { count } from "@/lib/counter";
import Link from "next/link";
import qrcode from "qrcode-generator";
import { useEffect, useMemo, useState } from "react";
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
/** True inside the phone preview on /app (the site shown in a frame), so nothing there nags or counts. */
export const inFrame = () => { try { return typeof window !== "undefined" && window.self !== window.top; } catch { return true; } };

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
  /** Show the offer? Not when opened from the icon, already added or turned off, or inside the preview frame. */
  const show = s.ready && !s.standalone && !s.stored && !inFrame();
  return { ...s, show, added: s.standalone || s.stored?.state === "added" };
}
export const markAdded = () => save("added");
export const markDismissed = () => save("dismissed");
export async function installHere() {
  if (!deferred) return false;
  await deferred.prompt(); const c = await deferred.userChoice; if (c.outcome === "accepted") save("added"); deferred = null; return true;
}

export function IosSteps() {
  return (
    <ol className="flex flex-col gap-2 text-[14px] text-ink2">
      <li className="flex items-center gap-2"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-wash text-xs font-medium text-green">1</span>
        <span>Tap Share <svg width="16" height="18" viewBox="0 0 16 18" aria-label="the Share icon" className="inline text-[#0a6cff]"><path d="M8 1v10M4.5 4.5 8 1l3.5 3.5M3 8H1.5v9h13V8H13" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg> at the bottom of Safari.</span></li>
      <li className="flex items-center gap-2"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-wash text-xs font-medium text-green">2</span>
        <span>Choose <strong className="font-medium">Add to Home Screen</strong>, then <strong className="font-medium">Add</strong>.</span></li>
    </ol>
  );
}

/** A QR code drawn on the page (no outside service). */
export function Qr({ text, size = 180 }: { text: string; size?: number }) {
  const cells = useMemo(() => { const q = qrcode(0, "M"); q.addData(text); q.make(); const n = q.getModuleCount(); const d: string[] = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d.push(`M${c + 4} ${r + 4}h1v1h-1z`); return { n, path: d.join("") }; }, [text]);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${cells.n + 8} ${cells.n + 8}`} role="img" aria-label="A QR code. Point your phone's camera at it to open Best in Class on your phone." shapeRendering="crispEdges" data-testid="app-qr">
      <rect width="100%" height="100%" fill="#fff" /><path d={cells.path} fill="#18181B" />
    </svg>
  );
}

export const phoneLink = () => (typeof window === "undefined" ? "/app?install=1" : `${window.location.origin}/app?install=1`);

/** On a computer: send the link to your phone. */
export function SendToPhone() {
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => setLink(phoneLink()), []);
  const mail = `mailto:?subject=${encodeURIComponent("Best in Class on my phone")}&body=${encodeURIComponent(`Open this on your phone to add Best in Class to your home screen:\n\n${link}`)}`;
  const copy = async () => { try { await navigator.clipboard.writeText(link); setCopied(true); window.setTimeout(() => setCopied(false), 2500); } catch { window.prompt("Copy this link:", link); } };
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center" data-testid="send-to-phone">
      <div className="self-center border border-line bg-white p-2 sm:self-auto">{link && <Qr text={link} />}</div>
      <div className="flex min-w-0 flex-col gap-3">
        <p className="text-[15px] text-ink2"><strong className="font-medium text-ink">Point your phone’s camera at the code</strong>, then tap the link that appears. Best in Class opens on your phone with the steps to add it to your home screen.</p>
        <div className="flex flex-wrap gap-2">
          <a href={mail} className={btn.outline} data-testid="app-email">Email me the link</a>
          <button type="button" className={btn.outline} onClick={copy} data-testid="app-copy">{copied ? "Copied ✓" : "Copy the link"}</button>
        </div>
        <p className="text-[12px] text-muted">“Email me the link” opens your own email app with the link written in. Nothing is sent by us.</p>
      </div>
    </div>
  );
}

/** On a phone: the steps to add it to the home screen. */
export function PhoneSteps({ onDone }: { onDone?: () => void }) {
  const a = useApp();
  if (a.standalone) return <p className="text-[15px] text-green" data-testid="app-standalone">You’re using Best in Class from your home screen ✓</p>;
  return (
    <div className="flex flex-col gap-3" data-testid="phone-steps">
      {a.ios ? <IosSteps /> : a.canPrompt
        ? <button type="button" className={`${btn.primary} self-start`} data-testid="app-install" onClick={() => installHere().then(() => onDone?.())}>Add to home screen</button>
        : <p className="text-[14px] text-ink2">Open your browser’s menu (⋮) and choose <strong className="font-medium">Add to Home screen</strong> or <strong className="font-medium">Install app</strong>.</p>}
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        <button type="button" className={`${btn.quiet} text-[13px]`} data-testid="app-added" onClick={() => { markAdded(); onDone?.(); }}>I’ve added it</button>
        <button type="button" className={`${btn.quiet} text-[13px]`} data-testid="app-dismiss" onClick={() => { markDismissed(); onDone?.(); }}>Don’t show this again</button>
      </div>
    </div>
  );
}

/** The offer in the footer and in My Studio. Both lead to the /app page, which shows the phone and the ways to get it. */
export default function GetApp({ variant }: { variant: "card" | "footer" }) {
  const a = useApp();
  const [open, setOpen] = useState(false);
  if (variant === "footer") {
    if (a.added) return <span className="text-sm text-muted">On your home screen ✓</span>;
    if (a.ready && inFrame()) return null;
    return <Link href="/app" className="text-green hover:text-ink" data-testid="app-footer">{a.phone ? "Add to your home screen" : "Get it on your phone"}</Link>;
  }
  if (!a.show) return null;
  return (
    <section className="mb-8 flex flex-col gap-4 border border-line bg-card p-5 sm:flex-row sm:items-start" data-testid="app-card" aria-labelledby="app-h">
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[14px] border border-line bg-paper shadow-sm"><Mark size={30} /></span>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div>
          <h2 id="app-h" className="font-serif text-xl font-normal">Keep your Studio one tap away</h2>
          <p className="mt-1 text-[14px] text-ink2">{a.phone ? "Add Best in Class to your home screen. It opens full screen like an app, with nothing to download from a store." : "Put Best in Class on your phone’s home screen. It opens full screen like an app, with nothing to download from a store."}</p>
        </div>
        {a.phone ? (open ? <PhoneSteps /> : <div className="flex flex-wrap items-center gap-4">
          <button type="button" className={btn.primary} data-testid="app-install-open" onClick={() => setOpen(true)}>Add to home screen</button>
          <Link href="/app" className={`${btn.quiet} text-[13px]`}>See what it looks like</Link></div>)
          : <div className="flex flex-wrap items-center gap-4">
            <Link href="/app" className={btn.primary} data-testid="app-get">Get it on your phone</Link>
            <button type="button" className={`${btn.quiet} text-[13px]`} data-testid="app-dismiss" onClick={markDismissed}>Not now</button></div>}
      </div>
    </section>
  );
}

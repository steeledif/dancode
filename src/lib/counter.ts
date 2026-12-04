// Anonymous counting for the owner's Numbers dashboard (owner, 4 Dec 2026). No cookies, nothing stored in the
// browser, no names: each page load gets a random visit id held only in memory, and the site sends small facts like
// "a video was finished" or "this visit has lasted 4 minutes". Civil Standards: we count to understand the site,
// never to make people stay longer. Sent to /api/count, which keeps them only once the database is connected.

export type CountKind =
  | "visit" | "page" | "beat" | "video_start" | "video_finish" | "watch"
  | "note" | "answer" | "cite" | "app_installed" | "book_pdf" | "event_interest" | "club_join";
export type CountData = { path?: string; item?: string; pillar?: string; kind?: string; seconds?: number; from?: string; device?: string; member?: boolean };

const visit = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Math.random()).slice(2);
let started = false;

function send(k: CountKind, d: CountData = {}) {
  if (typeof window === "undefined") return;
  try { if (window.self !== window.top) return; } catch { return; } // the phone preview on /app is not a visit
  if (navigator.webdriver && !(window as unknown as { __bicCount?: boolean }).__bicCount) return; // keep test robots out of the figures
  const body = JSON.stringify({ v: visit, k, d, t: Date.now() });
  try {
    if (navigator.sendBeacon) navigator.sendBeacon("/api/count", new Blob([body], { type: "application/json" }));
    else fetch("/api/count", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } }).catch(() => {});
  } catch { /* counting must never break the page */ }
}

/** Where the visit came from, in plain categories only (never the full address). */
function fromOf(ref: string) {
  if (!ref) return "direct";
  try {
    const h = new URL(ref).hostname;
    if (h === location.hostname) return "internal";
    if (/google|bing|duckduckgo|ecosia|yahoo/.test(h)) return "search";
    if (/whatsapp|facebook|instagram|t\.co|twitter|x\.com|linkedin|reddit|tiktok|threads/.test(h)) return "shared";
    return "other site";
  } catch { return "other"; }
}

/** Start the visit once per page load: one "visit", then a beat every 30 seconds while the page is in view. */
export function startVisit() {
  if (started || typeof window === "undefined") return;
  started = true;
  const ua = navigator.userAgent;
  send("visit", { from: fromOf(document.referrer), device: /iPad|Tablet/.test(ua) ? "tablet" : /Mobi|Android|iPhone/.test(ua) ? "phone" : "computer" });
  window.setInterval(() => { if (document.visibilityState === "visible") send("beat", { seconds: 30 }); }, 30_000);
}
export const countPage = (path: string) => send("page", { path });
export const count = (k: CountKind, d?: CountData) => send(k, d);

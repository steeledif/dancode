"use client";
// Best in Class on your phone (owner, 4 Dec 2026). The footer's and My Studio's "Get it on your phone" open this page:
// a phone drawn on the page showing the real site inside it (the live site in a frame, so it never goes out of date),
// what you get, and how to get it there. On a computer: a QR code, "Email me the link" and "Copy the link" (no outside
// service). On a phone, or arriving from the QR code (?install=1): the steps to add it to the home screen.
import Link from "next/link";
import { useEffect, useState } from "react";
import { Mark } from "@/components/Logo";
import { PhoneSteps, SendToPhone, installHere, useApp } from "@/components/GetApp";
import { PageTitle, btn } from "@/components/ui";

const PERKS: { title: string; body: string; icon: string }[] = [
  { title: "Full screen", body: "No address bar and no tabs. Just the page, like an app.", icon: "M5 3h14v18H5zM9 18h6" },
  { title: "One tap away", body: "The arch sits on your home screen beside everything else you use.", icon: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" },
  { title: "Nothing to download", body: "No app store, no account needed to start, and it takes almost no space.", icon: "M12 3v12M7 10l5 5 5-5M5 20h14" },
  { title: "Always up to date", body: "It updates itself whenever we improve something. There is nothing to install again.", icon: "M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5" },
  { title: "No notifications", body: "It never buzzes or calls you back. You open it when you choose to, as the Civil Standards ask.", icon: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM4 4l16 16" },
  { title: "Your Studio, close by", body: "Catch a thought on the bus, sketch it, or record a voice note while it’s fresh.", icon: "M4 20l4-1 11-11-3-3L5 16zM14 6l3 3" },
];

const APPS = ["Clock", "Photos", "Mail", "Notes", "Maps", "Weather", "Music", "Camera", "Calendar", "Settings", "Books", "Phone"];
const TINTS = ["#d9d4c7", "#c9d6cf", "#d6cdc0", "#cfd3dc", "#dcd2c9", "#c8d3d8"];

function Phone() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [time, setTime] = useState("9:41");
  useEffect(() => { const d = new Date(); setTime(`${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`); }, []);
  const SW = 276, SH = 598, scale = SW / 390;
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative" style={{ width: SW + 24, height: SH + 24 }} data-testid="app-phone" data-open={open ? "1" : "0"}>
        {/* The phone: a dark frame with rounded corners, side buttons and the camera island. */}
        <span aria-hidden="true" className="absolute -left-[3px] top-[110px] h-8 w-[3px] rounded-l bg-[#2a2a2e]" />
        <span aria-hidden="true" className="absolute -left-[3px] top-[160px] h-14 w-[3px] rounded-l bg-[#2a2a2e]" />
        <span aria-hidden="true" className="absolute -right-[3px] top-[140px] h-20 w-[3px] rounded-r bg-[#2a2a2e]" />
        <div className="absolute inset-0 rounded-[46px] bg-[#1c1c1f] shadow-[0_40px_60px_-30px_rgba(0,0,0,.55),inset_0_0_0_2px_#3a3a3f]" />
        <div className="absolute left-3 top-3 overflow-hidden rounded-[36px] bg-paper" style={{ width: SW, height: SH }}>
          {!open ? (
            <div className="relative flex h-full flex-col px-5 pb-4 pt-12" style={{ background: "linear-gradient(160deg,#1b4332 0%,#2d5a46 45%,#b08d3c 120%)" }} data-testid="app-home">
              <div className="grid grid-cols-4 gap-x-3 gap-y-4">
                {APPS.slice(0, 11).map((n, i) => (
                  <div key={n} className="flex flex-col items-center gap-1"><span className="h-[46px] w-[46px] rounded-[12px]" style={{ background: TINTS[i % TINTS.length], opacity: 0.85 }} /><span className="text-[9px] text-white/85">{n}</span></div>
                ))}
                <button type="button" onClick={() => setOpen(true)} className="flex flex-col items-center gap-1" aria-label="Open Best in Class" data-testid="app-icon">
                  <span className="flex h-[46px] w-[46px] items-center justify-center rounded-[12px] bg-[#f8f7f4] shadow-md ring-2 ring-white/70"><Mark size={28} /></span>
                  <span className="text-[9px] font-medium text-white">Best in Class</span>
                </button>
              </div>
              <div className="mt-auto flex justify-around rounded-[22px] bg-white/20 px-3 py-2.5 backdrop-blur">
                {[0, 1, 2, 3].map((i) => <span key={i} className="h-[42px] w-[42px] rounded-[11px]" style={{ background: TINTS[(i + 2) % TINTS.length], opacity: 0.85 }} />)}
              </div>
            </div>
          ) : (
            <div className="bic-app-open relative h-full bg-paper" style={{ ["--from" as string]: "88% 47%" }}>
              {!loaded && <div className="absolute inset-0 flex items-center justify-center"><Mark size={48} /></div>}
              <div className="absolute inset-x-0 bottom-0 top-9 overflow-hidden">
                <iframe src="/" title="Best in Class, as it looks on a phone" loading="lazy" onLoad={() => setLoaded(true)} className="origin-top-left border-0"
                  style={{ width: 390, height: (SH - 36) / scale, transform: `scale(${scale})` }} data-testid="app-frame" />
              </div>
            </div>
          )}
          {/* Status bar and camera island on top. */}
          <div className={`pointer-events-none absolute inset-x-0 top-0 flex h-9 items-center justify-between px-6 text-[11px] font-semibold ${open ? "bg-paper text-ink" : "text-white"}`}>
            <span>{time}</span><span aria-hidden="true">●●● ▮</span>
          </div>
          <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-2 h-[22px] w-[84px] -translate-x-1/2 rounded-full bg-black" />
          {open && <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1/2 h-1 w-24 -translate-x-1/2 rounded-full bg-ink/60" />}
        </div>
      </div>
      <div className="flex gap-2" role="group" aria-label="Phone view">
        <button type="button" aria-pressed={!open} className={`min-h-10 border px-4 text-sm ${!open ? "border-green bg-wash" : "border-line bg-card hover:bg-hover"}`} onClick={() => setOpen(false)} data-testid="app-view-home">Home screen</button>
        <button type="button" aria-pressed={open} className={`min-h-10 border px-4 text-sm ${open ? "border-green bg-wash" : "border-line bg-card hover:bg-hover"}`} onClick={() => setOpen(true)} data-testid="app-view-open">Opened</button>
      </div>
      <p className="max-w-[300px] text-center text-[12px] text-muted">{open ? "This is the real site inside the phone. Scroll and tap around." : "Tap the arch to open it."}</p>
    </div>
  );
}

export default function AppView() {
  const a = useApp();
  const [fromQr, setFromQr] = useState(false);
  const [here, setHere] = useState<"idle" | "steps" | "done">("idle");
  useEffect(() => { setFromQr(new URLSearchParams(window.location.search).has("install")); }, []);
  const phone = a.phone;
  return (
    <main className="mx-auto max-w-[1000px] px-4 pb-24 pt-12 sm:px-8">
      <PageTitle kicker="Best in Class, on your phone" title="One tap from your home screen">Add it to your phone and it opens full screen, like an app, with nothing to download from a store.</PageTitle>

      <div className="grid items-start gap-10 md:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        <div className={phone ? "order-2 md:order-1" : ""}><Phone /></div>
        <div className={`flex flex-col gap-8 ${phone ? "order-1 md:order-2" : ""}`}>
          <section className="border border-line bg-card p-5 sm:p-7" aria-labelledby="get-h" data-testid="app-get-box">
            {!a.ready ? <div className="h-40" /> : phone ? (
              <>
                <div className="kicker mb-2">{fromQr ? "You’re on your phone" : "On this phone"}</div>
                <h2 id="get-h" className="mb-4 font-serif text-[26px] font-normal leading-tight">{a.standalone ? "It’s on your home screen" : "Add it to your home screen"}</h2>
                <PhoneSteps />
                {a.ios && !a.standalone && <p className="mt-4 text-[12px] text-muted">On an iPhone, the home-screen app keeps its own notes, separate from Safari, until accounts arrive. Anything you write in the app stays in the app.</p>}
              </>
            ) : (
              <>
                <div className="kicker mb-2">From this computer</div>
                <h2 id="get-h" className="mb-5 font-serif text-[26px] font-normal leading-tight">Get it on your phone</h2>
                <SendToPhone />
              </>
            )}
          </section>

          <section aria-labelledby="perks-h">
            <h2 id="perks-h" className="mb-4 font-serif text-[26px] font-normal">What you get</h2>
            <ul className="grid gap-x-6 gap-y-5 sm:grid-cols-2" data-testid="app-perks">
              {PERKS.map((p) => (
                <li key={p.title} className="flex gap-3">
                  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" className="mt-0.5 shrink-0 text-green"><path d={p.icon} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  <span><span className="block font-medium">{p.title}</span><span className="text-[14px] text-ink2">{p.body}</span></span>
                </li>
              ))}
            </ul>
          </section>

          {!phone && a.ready && (
            <section className="border-t border-line pt-6" aria-labelledby="pc-h" data-testid="app-computer">
              <h2 id="pc-h" className="mb-2 font-serif text-xl font-normal">Or keep it on this computer</h2>
              <p className="text-[14px] text-ink2">It works on a computer too. It opens in its own window with no tabs or address bar, and gets its own icon on your dock or taskbar, so it’s easy to sit down and focus. Everything else is the same as the website.</p>
              {here === "done" || a.added ? <p className="mt-3 text-[14px] text-green">Added ✓</p> : a.canPrompt
                ? <button type="button" className={`${btn.outline} mt-3`} data-testid="app-install-here" onClick={() => installHere().then((ok) => ok && setHere("done"))}>Add to this computer</button>
                : here === "steps" ? <p className="mt-3 text-[14px] text-ink2" data-testid="app-computer-steps">In Chrome or Edge, use the install icon at the right of the address bar, or the menu (⋮) then <strong className="font-medium">Install Best in Class</strong>. In Safari on a Mac, choose <strong className="font-medium">File</strong>, then <strong className="font-medium">Add to Dock</strong>. Firefox doesn’t offer this yet.</p>
                : <button type="button" className={`${btn.quiet} mt-3`} onClick={() => setHere("steps")} data-testid="app-computer-how">How to add it to this computer</button>}
            </section>
          )}

          <p className="text-[13px] text-muted">Rather not? Everything works the same in your browser. <Link href="/studio" className="text-green underline underline-offset-4">Go to My Studio</Link></p>
        </div>
      </div>
    </main>
  );
}

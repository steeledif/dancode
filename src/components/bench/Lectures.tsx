"use client";
// The lecture finder and the Doorway editor (owner, 2 Dec 2026), on the Curator's Bench.
// Search by person and/or topic, follow a search, queue lectures (editor and curators), then make each one's
// Doorway from up to four "best bits" that play back to back. The editor publishes it into Classes.
// Until the YouTube key is connected, the results are sample videos and the player is a stand-in that keeps time.
import { useEffect, useMemo, useRef, useState } from "react";
import { Kicker, PillarGlyph, btn, chipClass } from "@/components/ui";
import { clock } from "@/components/Player";
import { newId, useBench, type QueueItem } from "@/lib/bench";
import { EVIDENCE, PILLARS, pillarOf, type ClassItem, type Evidence, type PillarId } from "@/lib/content";
import { SAMPLE_VIDEOS, type Found } from "@/lib/lecture-samples";
const SAMPLE_NAMES = [...new Set(SAMPLE_VIDEOS.flatMap((v) => v.speakers))];
import { blankThumb, newPerson } from "@/lib/thumbs";
import ThumbnailMaker from "./ThumbnailMaker";

const input = "min-h-10 border border-line bg-card px-3 text-sm";
const label = "flex flex-col gap-1 text-xs font-medium text-ink2";
const MAX_PIECES = 4;
const DOOR_MIN = 120, DOOR_MAX = 240;
const today = () => new Date().toISOString().slice(0, 10);
const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1);
const total = (p: { start: number; end: number }[]) => p.reduce((n, x) => n + Math.max(0, x.end - x.start), 0);
const toSecs = (s: string) => { const p = s.trim().split(":").map(Number); return p.some(isNaN) ? NaN : p.reduce((a, b) => a * 60 + b, 0); };

/* ---------- Search ---------- */

type Filters = { person: string; topic: string; min: 0 | 20 | 45; embeddable: boolean; captions: boolean; sort: "best" | "newest" | "longest" };
const START: Filters = { person: "", topic: "", min: 20, embeddable: true, captions: false, sort: "best" };

function search(f: Filters, live?: Found[]): { shown: Found[]; hidden: number } {
  const pw = words(f.person), tw = words(f.topic);
  const scored = live ? live.map((v, i) => ({ v, ok: true, score: live.length - i })) : SAMPLE_VIDEOS.map((v) => {
    const who = words(v.speakers.join(" ") + " " + v.channel);
    const what = words(`${v.title} ${v.topics.join(" ")} ${v.about}`);
    const p = pw.filter((w) => who.some((x) => x.startsWith(w))).length;
    const t = tw.filter((w) => what.some((x) => x.startsWith(w) || w.startsWith(x) && x.length > 3)).length;
    const ok = (!pw.length || p === pw.length) && (!tw.length || t > 0);
    return { v, ok, score: p * 3 + t };
  }).filter((x) => x.ok && (pw.length || tw.length));
  const pass = (v: Found) => v.mins >= f.min && (!f.embeddable || v.embeddable) && (!f.captions || v.captions);
  const shown = scored.filter((x) => pass(x.v)).sort((a, b) =>
    f.sort === "newest" ? b.v.date.localeCompare(a.v.date) : f.sort === "longest" ? b.v.mins - a.v.mins : b.score - a.score || b.v.date.localeCompare(a.v.date),
  ).map((x) => x.v);
  return { shown, hidden: scored.length - shown.length };
}

/** A video's picture until real thumbnails arrive: the stand-in stripes with its length. */
function Still({ v }: { v: { mins: number; title: string; thumb?: string } }) {
  return (
    <div className="stripes relative aspect-video w-full">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {v.thumb && <img src={v.thumb} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />}
      <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true"><span className="flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-paper pl-0.5 text-sm text-paper">▶</span></span>
      {v.mins > 0 && <span className="absolute bottom-2 right-2 bg-ink/75 px-1.5 text-[11px] tabular-nums text-paper">{v.mins} min</span>}
    </div>
  );
}

export function LectureFinder({ onOpen }: { onOpen: (queueId: string) => void }) {
  const b = useBench();
  const [f, setF] = useState<Filters>(START);
  const [ran, setRan] = useState<Filters | null>(null);
  const set = (p: Partial<Filters>) => setF((x) => ({ ...x, ...p }));
  const [live, setLive] = useState<{ on: boolean; items: Found[] | null; loading: boolean; error: string; partial?: boolean }>({ on: false, items: null, loading: false, error: "" });
  const res = useMemo(() => (ran && !live.loading ? search({ ...ran, min: live.partial ? 0 : f.min, embeddable: f.embeddable, captions: live.partial ? false : f.captions, sort: f.sort }, live.on ? live.items ?? [] : undefined) : null), [ran, f.min, f.embeddable, f.captions, f.sort, live]);
  const queued = (id: string) => b.queue.find((q) => q.videoId === id);
  // Ask the server whether the YouTube key is in, as soon as the page opens (an empty query costs no YouTube quota).
  useEffect(() => {
    let on = true;
    fetch("/api/youtube").then((r) => r.json()).then((j: { live: boolean }) => { if (on) setLive((l) => ({ ...l, on: j.live })); }).catch(() => {});
    return () => { on = false; };
  }, []);
  const go = async (x: Filters = f) => {
    if (!x.person.trim() && !x.topic.trim()) return;
    setRan(x); setLive((l) => ({ ...l, loading: true, error: "" }));
    try {
      const r = await fetch(`/api/youtube?${new URLSearchParams({ person: x.person, topic: x.topic, length: x.min >= 20 ? "long" : "any" })}`);
      const j = await r.json() as { live: boolean; items?: Found[]; error?: string; partial?: boolean };
      setLive({ on: j.live, items: j.items ?? [], loading: false, error: j.error ?? "", partial: !!j.partial });
    } catch { setLive({ on: false, items: null, loading: false, error: "" }); }
  };
  const add = (v: Found) => {
    const item: QueueItem = {
      id: newId("q"), videoId: v.id, title: v.title, speakers: v.speakers, channel: v.channel, mins: v.mins,
      addedBy: b.asCurator ? "curator" : "editor", added: today(), ready: false, pieces: [],
      pillar: v.pillar, topicId: "", ev: 3, mechanism: "", prompt: "",
    };
    b.set((s) => ({ queue: [item, ...s.queue] }));
  };
  const following = b.follows.some((x) => x.person.trim().toLowerCase() === (ran?.person ?? "").trim().toLowerCase() && x.topic.trim().toLowerCase() === (ran?.topic ?? "").trim().toLowerCase());

  return (
    <div className="flex flex-col gap-6">
      <form className="grid gap-4 border border-line bg-sheet p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end" onSubmit={(e) => { e.preventDefault(); go(); }}>
        <label className={label}>Person or channel<input className={input} value={f.person} onChange={(e) => set({ person: e.target.value })} placeholder="for example Amara Lind" /></label>
        <label className={label}>Topic<input className={input} value={f.topic} onChange={(e) => set({ topic: e.target.value })} placeholder="for example stress, Roman concrete" /></label>
        <button type="submit" className={btn.primary} disabled={!f.person.trim() && !f.topic.trim()}>Search</button>
        <div className="flex flex-wrap items-center gap-2 md:col-span-3" role="group" aria-label="Filters">
          <span className="text-xs text-muted">Length</span>
          {([[0, "Any"], [20, "20 min +"], [45, "45 min +"]] as const).map(([m, l]) => <button key={m} type="button" aria-pressed={f.min === m} className={chipClass(f.min === m)} onClick={() => set({ min: m })}>{l}</button>)}
          <span className="ml-2 text-xs text-muted">Only</span>
          <button type="button" aria-pressed={f.embeddable} className={chipClass(f.embeddable)} onClick={() => set({ embeddable: !f.embeddable })}>Can be shown here</button>
          <button type="button" aria-pressed={f.captions} className={chipClass(f.captions)} onClick={() => set({ captions: !f.captions })}>Has captions</button>
          <label className="ml-auto flex items-center gap-2 text-xs text-muted">Order
            <select className={`${input} min-h-9`} value={f.sort} onChange={(e) => set({ sort: e.target.value as Filters["sort"] })}><option value="best">Best match</option><option value="newest">Newest</option><option value="longest">Longest</option></select>
          </label>
        </div>
      </form>
      {live.on ? <p className="-mt-3 border-l-2 border-green pl-3 text-[13px] text-ink2"><strong className="font-medium">Searching YouTube.</strong> Lectures that can’t be shown on other sites are left out unless you untick “Can be shown here”. The pillar shown is only a guess; you choose it in the queue.</p>
        : <p className="-mt-3 border-l-2 border-sienna pl-3 text-[13px] text-ink2"><strong className="font-medium">Not connected to YouTube yet.</strong> For now it searches made-up sample lectures only, so the screens can be tried. Real results arrive once the free YouTube key is added.</p>}
      {live.loading && <p className="text-sm text-muted" role="status">Searching…</p>}
      {live.error && <p className={`text-sm ${live.partial ? "text-ink2" : "text-sienna"}`} role="alert">{live.error}</p>}

      {res && (
        <section aria-live="polite">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3 border-b border-ink pb-2.5">
            <h3 className="font-serif text-2xl font-normal">{res.shown.length} {res.shown.length === 1 ? "lecture" : "lectures"}{res.hidden ? <span className="ml-2 text-sm text-muted">({res.hidden} more hidden by the filters)</span> : null}</h3>
            <button type="button" className={following ? btn.quiet : btn.outline} disabled={following}
              onClick={() => b.set((s) => ({ follows: [{ id: newId("fo"), person: ran!.person.trim(), topic: ran!.topic.trim(), since: today() }, ...s.follows] }))}>
              {following ? "Following this search" : "Follow this search"}
            </button>
          </div>
          {res.shown.length === 0 && (
            <div className="my-3 border border-line bg-sheet px-5 py-4 text-[15px] text-ink2">
              <p className="mb-1 font-medium text-ink">{res.hidden ? "The filters are hiding every match. Try loosening them." : "Nothing found in the sample lectures."}</p>
              {!res.hidden && live.on && <p>Try fewer words, or just a name or just a topic.</p>}
              {!res.hidden && !live.on && <p>This search is not connected to YouTube yet: it only looks through {SAMPLE_VIDEOS.length} made-up sample lectures, so real names won’t be found. Real results arrive once the free YouTube key is added. To try it now, search for {SAMPLE_NAMES.slice(0, 4).map((n, i) => <span key={n}>{i ? ", " : ""}<button type="button" className="text-green underline underline-offset-4" onClick={() => { const nf = { ...f, person: n, topic: "" }; setF(nf); go(nf); }}>{n}</button></span>)}, or a topic such as <button type="button" className="text-green underline underline-offset-4" onClick={() => { const nf = { ...f, person: "", topic: "stress" }; setF(nf); go(nf); }}>stress</button>.</p>}
            </div>
          )}
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {res.shown.map((v) => {
              const q = queued(v.id);
              return (
                <li key={v.id} className="flex flex-col overflow-hidden border border-line">
                  <Still v={v} />
                  <div className="flex flex-1 flex-col gap-1.5 bg-card p-4">
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: pillarOf(v.pillar).colour }}><PillarGlyph id={v.pillar} size={9} />{live.on ? "Pillar guess" : "Suggested"}: {pillarOf(v.pillar).short}</span>
                    <span className="font-serif text-lg leading-snug">{v.title}</span>
                    <span className="text-[13px] text-ink2">{v.speakers.join(", ")}</span>
                    <span className="text-xs text-muted">{v.channel}{v.mins > 0 ? ` · ${v.mins} min` : ""} · {new Date(v.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
                    <span className="text-xs text-muted">{live.partial ? "Not checked yet" : <>{v.captions ? "Captions" : "No captions"}{v.embeddable ? "" : " · Can’t be shown on other sites"}</>}{v.url && <> · <a href={v.url} target="_blank" rel="noreferrer" className="text-green underline underline-offset-4">Watch on YouTube</a></>}</span>
                    <div className="mt-auto pt-2">
                      {q ? <button type="button" className={btn.quiet} onClick={() => onOpen(q.id)}>In the queue · open it</button>
                        : <button type="button" className={btn.outline} disabled={!v.embeddable} onClick={() => add(v)}>Add to the queue</button>}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section>
        <Kicker className="mb-1">Searches you follow</Kicker>
        <p className="mb-2 text-[13px] text-muted">Once the key is in, each is checked once a day and new lectures are added to the queue for a person to look at. Nothing is ever published by itself.</p>
        {b.follows.length === 0 ? <p className="text-sm text-muted">None yet. Run a search, then press “Follow this search”.</p> : b.follows.map((x) => {
          const n = live.on ? -1 : search({ ...START, person: x.person, topic: x.topic }).shown.length;
          return (
            <div key={x.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-2.5 text-sm">
              <span><span className="font-medium">{[x.person, x.topic].filter(Boolean).join(" · ")}</span><span className="ml-2 text-muted">{n >= 0 ? `${n} ${n === 1 ? "match" : "matches"} today · ` : ""}following since {x.since}</span></span>
              <span className="flex gap-4 text-[13px]">
                <button type="button" className="text-green underline underline-offset-4" onClick={() => { const nf = { ...f, person: x.person, topic: x.topic }; setF(nf); go(nf); }}>Show</button>
                <button type="button" className="text-muted underline underline-offset-4" onClick={() => b.set((s) => ({ follows: s.follows.filter((y) => y.id !== x.id) }))}>Stop following</button>
              </span>
            </div>
          );
        })}
      </section>
    </div>
  );
}

/* ---------- The queue ---------- */

export function LectureQueue({ open, setOpen }: { open: string | null; setOpen: (id: string | null) => void }) {
  const b = useBench();
  const item = b.queue.find((q) => q.id === open);
  if (item) return <DoorwayEditor key={item.id} item={item} onBack={() => setOpen(null)} />;
  return (
    <div>
      {b.queue.length === 0 && <p className="text-sm text-muted">The queue is empty. Find lectures in “Find lectures” and add them here.</p>}
      {b.queue.map((q) => {
        const t = total(q.pieces);
        return (
          <div key={q.id} className="grid gap-3 border-b border-line py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div>
              <div className="flex items-center gap-2 font-serif text-lg"><PillarGlyph id={q.pillar} />{q.title}</div>
              <div className="text-[13px] text-muted">{q.speakers.join(", ")} · {q.channel} · {q.mins} min · added by {q.addedBy === "curator" ? "a curator" : "the editor"}</div>
              <div className={`text-xs ${t >= DOOR_MIN && t <= DOOR_MAX ? "text-green" : "text-muted"}`}>
                {q.pieces.length ? `Doorway: ${q.pieces.length} ${q.pieces.length === 1 ? "piece" : "pieces"}, ${clock(t)}` : "No Doorway yet"}{q.ready ? " · marked ready for the editor" : ""}
              </div>
            </div>
            <div className="flex gap-3">
              <button type="button" className={btn.primary} onClick={() => setOpen(q.id)}>Make the Doorway</button>
              <button type="button" className={btn.quiet} onClick={() => b.set((s) => ({ queue: s.queue.filter((x) => x.id !== q.id) }))}>Set aside</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- The Doorway editor ---------- */

type Piece = QueueItem["pieces"][number];
const PIECE_COLOURS = ["#1B4332", "#9A3412", "#24506A", "#6E3157"];
const PAPER_C = "#F8F7F4";

/** How one piece leads into the next. Times in seconds: fade out, hold, fade in. The sound always fades too. */
export type JoinId = "dip" | "black" | "title" | "cut" | "cross";
export const TRANSITIONS: Record<JoinId, { id: JoinId; name: string; what: string; out: number; hold: number; in: number }> = {
  dip: { id: "dip", name: "Soft dip", what: "Fades to the paper colour and back.", out: 0.5, hold: 0.2, in: 0.5 },
  black: { id: "black", name: "Dip to black", what: "Fades through black, like a film.", out: 0.5, hold: 0.25, in: 0.5 },
  title: { id: "title", name: "Title card", what: "A card in the pillar colour with the next piece’s note.", out: 0.4, hold: 1.8, in: 0.4 },
  cut: { id: "cut", name: "Straight cut", what: "No picture change; only the sound dips briefly.", out: 0.15, hold: 0, in: 0.15 },
  // Crossfade (owner, 4 Dec 2026): the next piece is already playing underneath and the two blend, picture and sound.
  cross: { id: "cross", name: "Crossfade", what: "The end of one piece blends into the start of the next, picture and sound together.", out: 1.2, hold: 0, in: 0 },
};
const JOIN_ORDER: JoinId[] = ["dip", "cross", "black", "title", "cut"];
const joinOf = (q: QueueItem, i: number): JoinId => q.joins?.[i] ?? q.joinDefault ?? "dip";

function Veil({ v }: { v: { a: number; colour: string; text?: string } }) {
  if (v.a <= 0.001) return null;
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-8" style={{ background: v.colour, opacity: v.a }} aria-hidden="true">
      {v.text && <span className="max-w-[80%] text-center font-serif text-[clamp(20px,3vw,34px)] leading-snug text-paper">{v.text}</span>}
    </div>
  );
}

/* The real YouTube player for lectures found on YouTube (owner, 3 Dec 2026). The IFrame API lets us read the time,
   seek and play or pause, so pieces are marked on the actual video. Plays from youtube-nocookie.com. */
type YTPlayer = { setVolume(v: number): void; getCurrentTime(): number; getDuration(): number; getPlayerState(): number; seekTo(s: number, allow: boolean): void; playVideo(): void; pauseVideo(): void; setPlaybackRate(r: number): void; destroy(): void };
type YTApi = { Player: new (el: HTMLElement, o: Record<string, unknown>) => YTPlayer };
function loadYT(): Promise<YTApi> {
  const w = window as unknown as { YT?: YTApi & { loaded?: number }; onYouTubeIframeAPIReady?: () => void; __ytWait?: Promise<YTApi> };
  if (w.YT?.Player) return Promise.resolve(w.YT);
  if (!w.__ytWait) w.__ytWait = new Promise((ok) => {
    const prev = w.onYouTubeIframeAPIReady;
    w.onYouTubeIframeAPIReady = () => { prev?.(); ok(w.YT!); };
    const sc = document.createElement("script"); sc.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(sc);
  });
  return w.__ytWait;
}

function DoorwayEditor({ item, onBack }: { item: QueueItem; onBack: () => void }) {
  const b = useBench();
  const ytId = item.videoId.startsWith("yt-") ? item.videoId.slice(3) : null;
  const ytBox = useRef<HTMLDivElement>(null);
  const yt = useRef<YTPlayer | null>(null);
  // A second player under the first, only for crossfades: it waits at the next piece and the two blend.
  const ytBox2 = useRef<HTMLDivElement>(null);
  const yt2 = useRef<YTPlayer | null>(null);
  const hasCross = item.pieces.length > 1 && item.pieces.slice(1).some((_, i) => (item.joins?.[i] ?? item.joinDefault ?? "dip") === "cross");
  const [ytLen, setYtLen] = useState(0);
  const [ytProblem, setYtProblem] = useState("");
  const len = ytId ? ytLen || item.mins * 60 : item.mins * 60;
  const [t, setTState] = useState(0);
  const [playing, setPlayingState] = useState(false);
  // One way to move and play, whichever player is showing.
  const setT = (x: number | ((v: number) => number)) => setTState((v) => { const n = typeof x === "function" ? x(v) : x; if (yt.current) yt.current.seekTo(n, true); return n; });
  const setPlaying = (on: boolean) => { setPlayingState(on); if (yt.current) (on ? yt.current.playVideo() : yt.current.pauseVideo()); };
  useEffect(() => {
    if (!ytId || !ytBox.current) return;
    let live = true, poll = 0;
    const holder = document.createElement("div"); ytBox.current.appendChild(holder);
    loadYT().then((YT) => {
      if (!live) return;
      yt.current = new YT.Player(holder, {
        videoId: ytId, host: "https://www.youtube-nocookie.com", width: "100%", height: "100%",
        playerVars: { rel: 0, modestbranding: 1, playsinline: 1, controls: 1 },
        events: {
          onReady: () => {
            const d = Math.floor(yt.current?.getDuration() ?? 0);
            if (d) { setYtLen(d); if (!item.mins) b.set((s) => ({ queue: s.queue.map((q) => (q.id === item.id ? { ...q, mins: Math.max(1, Math.round(d / 60)) } : q)) })); }
            poll = window.setInterval(() => { const p = yt.current; if (!p) return; setTState(p.getCurrentTime()); setPlayingState(p.getPlayerState() === 1); }, 250);
          },
          onError: (e: { data: number }) => setYtProblem(e.data === 101 || e.data === 150 ? "The owner of this video doesn’t allow it to be played on other sites, so it can’t become a class here." : "This video couldn’t be loaded. It may have been removed or made private."),
        },
      });
    }).catch(() => setYtProblem("YouTube’s player couldn’t be loaded."));
    return () => { live = false; window.clearInterval(poll); yt.current?.destroy(); yt.current = null; holder.remove(); };
  }, [ytId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!ytId || !hasCross || !ytBox2.current) return;
    let live = true;
    const holder = document.createElement("div"); ytBox2.current.appendChild(holder);
    loadYT().then((YT) => {
      if (!live) return;
      const pl = new YT.Player(holder, { videoId: ytId, host: "https://www.youtube-nocookie.com", width: "100%", height: "100%",
        playerVars: { rel: 0, modestbranding: 1, playsinline: 1, controls: 0 }, events: { onReady: () => { pl.setVolume(0); yt2.current = pl; } } });
    }).catch(() => {});
    return () => { live = false; yt2.current?.destroy(); yt2.current = null; holder.remove(); };
  }, [ytId, hasCross]);
  const [speed, setSpeed] = useState(1);
  const [markIn, setMarkIn] = useState<number | null>(null);
  const [preview, setPreview] = useState<{ i: number; fade: boolean } | null>(null);
  const [veil, setVeil] = useState<{ a: number; colour: string; text?: string }>({ a: 0, colour: PAPER_C });
  const tRef = useRef(0);
  const [msg, setMsg] = useState("");
  const pieces = item.pieces;
  const save = (patch: Partial<QueueItem>) => b.set((s) => ({ queue: s.queue.map((q) => (q.id === item.id ? { ...q, ...patch } : q)) }));
  const setPieces = (p: Piece[]) => save({ pieces: p });
  const sum = total(pieces);
  const okLen = sum >= DOOR_MIN && sum <= DOOR_MAX;

  // The stand-in player keeps time; in preview it runs through the pieces in order with a short fade between them.
  const tick = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (!playing || ytId) return;
    tick.current = window.setInterval(() => setTState((x) => Math.min(len, x + 0.25 * speed)), 250);
    return () => window.clearInterval(tick.current);
  }, [playing, speed, len, ytId]);
  useEffect(() => { yt.current?.setPlaybackRate(speed === 1 ? 1 : 2); }, [speed]);
  useEffect(() => { tRef.current = t; }, [t]);
  // The Doorway preview: plays the pieces in order and makes each join with its transition (owner, 3 Dec 2026).
  // Every transition also fades the sound down and back up. Runs on the screen's own clock, so fades are smooth.
  const playingPreview = !!preview;
  useEffect(() => {
    if (!playingPreview) return;
    let i = 0, phase: "play" | "out" | "hold" | "in" = "play", since = performance.now(), raf = 0, ended = false;
    let act = 0; // which player is on top: 0 = the main one, 1 = the crossfade one
    const players = () => [yt.current, yt2.current] as (YTPlayer | null)[];
    const top = () => players()[act];
    const layer = (k: number) => { if (ytBox2.current) ytBox2.current.style.opacity = String(k); };
    const vol = (k: number) => top()?.setVolume(Math.round(Math.max(0, Math.min(1, k)) * 100));
    const now = () => (top() ? top()!.getCurrentTime() : tRef.current);
    const cued: Record<number, boolean> = {};
    const step = () => {
      if (ended) return;
      const p = pieces[i], next = pieces[i + 1];
      const tr = TRANSITIONS[next ? joinOf(item, i) : "dip"];
      const clock_ = performance.now(), el = (clock_ - since) / 1000;
      const veilFor = (a: number) => setVeil({ a, colour: tr.id === "black" ? "#000" : tr.id === "title" ? pillarOf(item.pillar).colour : PAPER_C, text: tr.id === "title" && next ? next.label.trim() || `Part ${i + 2}` : undefined });
      const other = players()[1 - act];
      const crossing = tr.id === "cross" && !!next && !!other;
      if (phase === "play") {
        // Get the other player ready at the next piece a few seconds early, paused and silent.
        if (crossing && !cued[i] && now() >= p.end - tr.out - 4) { cued[i] = true; other!.setVolume(0); other!.seekTo(next!.start, true); other!.pauseVideo(); }
        if (now() >= p.end - tr.out) { phase = "out"; since = clock_; if (crossing) other!.playVideo(); }
      } else if (phase === "out" && crossing) {
        const k = Math.min(1, el / tr.out);
        top()?.setVolume(Math.round((1 - k) * 100)); other!.setVolume(Math.round(k * 100));
        layer(act === 0 ? k : 1 - k);
        if (k >= 1) {
          top()?.pauseVideo(); act = 1 - act; i += 1; phase = "play"; since = clock_;
          setPreview({ i, fade: false });
        }
      } else if (phase === "out") {
        const k = Math.min(1, el / tr.out);
        if (tr.id !== "cut" || !next) veilFor(k); vol(1 - k);
        if (k >= 1) {
          top()?.pauseVideo(); setPlayingState(false);
          if (!next) { ended = true; setVeil((v) => ({ ...v, a: 0 })); vol(1); setPreview(null); return; }
          if (act === 0) setT(next.start); else top()?.seekTo(next.start, true);
          phase = "hold"; since = clock_;
        }
      } else if (phase === "hold") {
        if (el >= tr.hold) { top()?.playVideo(); if (act === 0) setPlaying(true); phase = "in"; since = clock_; setPreview({ i: i + 1, fade: false }); }
      } else {
        const k = Math.min(1, el / tr.in);
        if (tr.id !== "cut") veilFor(1 - k); vol(k);
        if (k >= 1) { i += 1; phase = "play"; since = clock_; setVeil((v) => ({ ...v, a: 0 })); }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      ended = true; cancelAnimationFrame(raf); setVeil((v) => ({ ...v, a: 0 }));
      // Hand back to the main player where the preview ended, and hide the crossfade one.
      if (act === 1 && yt.current && yt2.current) { const at = yt2.current.getCurrentTime(); yt2.current.pauseVideo(); yt.current.seekTo(at, true); setTState(at); }
      yt2.current?.setVolume(0); layer(0); yt.current?.setVolume(100);
    };
  }, [playingPreview]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!ytId && len && t >= len) setPlayingState(false); }, [t, len, ytId]);

  const startPreview = () => { if (!pieces.length) return; setT(pieces[0].start); setPreview({ i: 0, fade: false }); setPlaying(true); };
  const stop = () => { setPreview(null); setPlaying(false); };
  const mark = () => {
    if (markIn === null) { setMarkIn(Math.floor(t)); setMsg("Start marked. Play on, then press “Mark end”."); return; }
    const s = Math.min(markIn, Math.floor(t)), e = Math.max(markIn, Math.floor(t));
    if (e - s < 5) { setMsg("A piece needs to be at least 5 seconds long."); return; }
    if (pieces.length >= MAX_PIECES) { setMsg(`Up to ${MAX_PIECES} pieces.`); return; }
    setPieces([...pieces, { start: s, end: e, label: "" }]); setMarkIn(null); setMsg("");
  };
  const edit = (i: number, p: Partial<Piece>) => setPieces(pieces.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const move = (i: number, d: -1 | 1) => { const n = [...pieces]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; setPieces(n); };
  const seek = (e: React.MouseEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); setT(Math.round(((e.clientX - r.left) / r.width) * len)); };

  const publish = () => {
    const miss = [!okLen && "a Doorway of 2 to 4 minutes", !item.topicId && "a topic", !item.mechanism.trim() && "the mechanism", !item.prompt.trim() && "an effort prompt"].filter(Boolean);
    if (miss.length) { setMsg(`Still needed: ${miss.join(", ")}.`); return; }
    const c: ClassItem = {
      id: newId("imp"), topicId: item.topicId, pillar: item.pillar, title: item.title, by: item.speakers.join(", "), role: "Lecture",
      mins: item.mins, ev: item.ev, mechanism: item.mechanism.trim(), body: [], prompt: item.prompt.trim(), date: today(),
      credit: { channel: item.channel, platform: "YouTube" }, transcript: [], transcriptKind: "key",
      doorway: [pieces[0].start, pieces[0].end], pieces: pieces.map((p) => [p.start, p.end] as [number, number]), joins: pieces.slice(1).map((_, i) => joinOf(item, i)), thumb: item.thumb,
    };
    b.set((s) => ({ imported: [c, ...s.imported], queue: s.queue.filter((q) => q.id !== item.id) }));
    onBack();
  };

  const now = preview ? pieces[preview.i] : undefined;
  return (
    <div className="flex flex-col gap-6">
      <button type="button" className="self-start text-[13px] text-muted hover:text-ink" onClick={() => { stop(); onBack(); }}>← Back to the queue</button>
      <div>
        <h3 className="font-serif text-[28px] font-normal leading-tight">{item.title}</h3>
        <p className="text-sm text-muted">{item.speakers.join(", ")} · {item.channel}{len ? ` · ${clock(len)}` : ""}{ytId && <> · <a href={`https://www.youtube.com/watch?v=${ytId}`} target="_blank" rel="noreferrer" className="text-green underline underline-offset-4">Open on YouTube</a></>}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-3">
          {ytId ? (
            <div className="relative aspect-video overflow-hidden bg-ink">
              <div ref={ytBox} className="absolute inset-0 [&>iframe]:h-full [&>iframe]:w-full" />
              <div ref={ytBox2} className="pointer-events-none absolute inset-0 [&>iframe]:h-full [&>iframe]:w-full" style={{ opacity: 0 }} aria-hidden="true" />
              {preview && <span className="pointer-events-none absolute left-3 top-3 bg-paper px-2 py-1 text-[11px] font-medium text-ink">Doorway preview · piece {Math.min(preview.i + 1, pieces.length)} of {pieces.length}</span>}
              <Veil v={veil} />
              {ytProblem && <div className="absolute inset-0 flex items-center justify-center bg-paper p-6 text-center text-sm text-ink2">{ytProblem}</div>}
            </div>
          ) : (
          <div className="stripes relative aspect-video overflow-hidden">
            <span className="absolute left-3 top-3 bg-paper px-2 py-1 text-[11px] font-medium text-ink">{preview ? `Doorway preview · piece ${Math.min(preview.i + 1, pieces.length)} of ${pieces.length}` : "Stand-in for the YouTube player"}</span>
            <span className="absolute bottom-3 left-3 font-mono text-xs text-[#8e8c84]">{now?.label || item.title.toLowerCase()}</span>
            <span className="absolute bottom-3 right-3 bg-ink/75 px-2 py-0.5 font-mono text-sm tabular-nums text-paper">{clock(t)} / {clock(len)}</span>
            <Veil v={veil} />
            {!playing && !preview && <button type="button" onClick={() => setPlaying(true)} aria-label="Play" className="absolute inset-0 flex items-center justify-center"><span className="flex h-16 w-16 items-center justify-center rounded-full border-[1.5px] border-paper pl-1 text-xl text-paper">▶</span></button>}
          </div>
          )}

          {/* The timeline: the whole lecture, with the pieces marked on it. */}
          <div onClick={seek} role="slider" tabIndex={0} aria-label="Position in the lecture" aria-valuemin={0} aria-valuemax={len} aria-valuenow={Math.round(t)} aria-valuetext={clock(t)}
            onKeyDown={(e) => { if (e.key === "ArrowRight") setT(Math.min(len, t + 10)); if (e.key === "ArrowLeft") setT(Math.max(0, t - 10)); }}
            className="relative h-10 cursor-pointer border border-line bg-card">
            {pieces.map((p, i) => <span key={i} className="absolute inset-y-1 opacity-80" style={{ left: `${(p.start / len) * 100}%`, width: `${Math.max(0.4, ((p.end - p.start) / len) * 100)}%`, background: PIECE_COLOURS[i] }} title={`Piece ${i + 1}`} />)}
            {markIn !== null && <span className="absolute inset-y-0 w-0.5 bg-sienna" style={{ left: `${(markIn / len) * 100}%` }} />}
            <span className="absolute inset-y-0 w-0.5 bg-ink" style={{ left: `${(t / len) * 100}%` }} />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="min-h-10 min-w-20 border border-ink bg-card px-3 text-[13px] font-medium" onClick={() => (preview ? stop() : setPlaying(!playing))}>{playing ? "Pause" : "Play"}</button>
            <button type="button" className="min-h-10 border border-line bg-card px-3 text-[13px]" onClick={() => setT(Math.max(0, t - 10))}>−10 s</button>
            <button type="button" className="min-h-10 border border-line bg-card px-3 text-[13px]" onClick={() => setT(Math.min(len, t + 10))}>+10 s</button>
            <button type="button" className="min-h-10 border border-line bg-card px-3 text-[13px]" onClick={() => setSpeed(speed === 1 ? 4 : 1)} aria-pressed={speed === 4}>Speed {speed === 1 ? 1 : ytId ? 2 : 4}×</button>
            <button type="button" className={`min-h-10 px-4 text-[13px] font-medium ${markIn === null ? "bg-green text-paper" : "bg-sienna text-white"}`} onClick={mark} disabled={!!preview || (markIn === null && pieces.length >= MAX_PIECES)}>
              {markIn === null ? "Mark start" : `Mark end (started ${clock(markIn)})`}
            </button>
            {markIn !== null && <button type="button" className={btn.quiet} onClick={() => { setMarkIn(null); setMsg(""); }}>Cancel</button>}
            {ytId && <span className="ml-auto font-mono text-sm tabular-nums text-ink2">{clock(t)} / {clock(len)}</span>}
          </div>
          <p className="text-[13px] text-ink2" aria-live="polite">{msg || "Play or click the timeline, press “Mark start” at the beginning of a good moment and “Mark end” when it finishes. Up to 4 pieces."}</p>
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <Kicker>The pieces, in playing order</Kicker>
            <span className={`text-sm tabular-nums ${okLen ? "text-green" : "text-muted"}`}>{clock(sum)} of 2:00–4:00</span>
          </div>
          {pieces.length > 1 && (
            <label className="flex flex-wrap items-center gap-2 text-xs text-ink2">Transition between pieces
              <select className={`${input} min-h-9`} value={item.joinDefault ?? "dip"} onChange={(e) => save({ joinDefault: e.target.value as JoinId, joins: [] })}>
                {JOIN_ORDER.map((id) => <option key={id} value={id}>{TRANSITIONS[id].name}</option>)}
              </select>
              <span className="text-muted">{TRANSITIONS[item.joinDefault ?? "dip"].what} Change any single join below.</span>
            </label>
          )}
          {pieces.length === 0 && <p className="border border-dashed border-line px-4 py-6 text-center text-sm text-muted">No pieces yet.</p>}
          {pieces.map((p, i) => (
            <div key={i} className="flex flex-col gap-2 border border-line bg-card p-3" style={{ borderLeft: `4px solid ${PIECE_COLOURS[i]}` }}>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium">Piece {i + 1} · {clock(p.end - p.start)}</span>
                <span className="flex gap-1">
                  <button type="button" className="min-h-8 min-w-8 border border-line" aria-label={`Move piece ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)}>▲</button>
                  <button type="button" className="min-h-8 min-w-8 border border-line" aria-label={`Move piece ${i + 1} down`} disabled={i === pieces.length - 1} onClick={() => move(i, 1)}>▼</button>
                  <button type="button" className="min-h-8 border border-line px-2" onClick={() => { stop(); setT(p.start); setPlaying(true); }}>Play</button>
                  <button type="button" className="min-h-8 border border-line px-2 text-sienna" onClick={() => setPieces(pieces.filter((_, j) => j !== i))}>Remove</button>
                </span>
              </div>
              <input className={input} value={p.label} onChange={(e) => edit(i, { label: e.target.value })} placeholder="What happens here (for you only)" aria-label={`Note for piece ${i + 1}`} />
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {(["start", "end"] as const).map((k) => (
                  <div key={k} className="flex flex-wrap items-center gap-1">
                    <span className="w-9 text-xs text-muted">{k === "start" ? "From" : "To"}</span>
                    <button type="button" className="min-h-9 min-w-8 border border-line text-xs" aria-label={`${k} one second earlier`} onClick={() => edit(i, { [k]: Math.max(0, p[k] - 1) })}>−</button>
                    <input className={`${input} min-h-9 w-[4.5rem] px-1 text-center tabular-nums`} defaultValue={clock(p[k])} key={p[k]} aria-label={`Piece ${i + 1} ${k}`}
                      onBlur={(e) => { const v = toSecs(e.target.value); if (!isNaN(v) && v >= 0 && v <= len) edit(i, { [k]: v }); else e.target.value = clock(p[k]); }} />
                    <button type="button" className="min-h-9 min-w-8 border border-line text-xs" aria-label={`${k} one second later`} onClick={() => edit(i, { [k]: Math.min(len, p[k] + 1) })}>+</button>
                  </div>
                ))}
              </div>
              {i < pieces.length - 1 && (
                <label className="mt-1 flex flex-wrap items-center gap-2 border-t border-line2 pt-2 text-xs text-ink2">Then, into piece {i + 2}:
                  <select className={`${input} min-h-9`} value={joinOf(item, i)} onChange={(e) => { const j = [...(item.joins ?? [])]; j[i] = e.target.value as JoinId; save({ joins: j }); }}>
                    {JOIN_ORDER.map((id) => <option key={id} value={id}>{TRANSITIONS[id].name}</option>)}
                  </select>
                </label>
              )}
            </div>
          ))}
          <button type="button" className={btn.outline} disabled={!pieces.length} onClick={() => (preview ? stop() : startPreview())}>{preview ? "Stop the preview" : "Preview the Doorway"}</button>
        </div>
      </div>

      <ThumbSection item={item} save={save} />

      <section className="grid gap-4 border border-line bg-sheet p-5 md:grid-cols-2">
        <h4 className="font-serif text-xl md:col-span-2">The class</h4>
        <label className={label}>Pillar<select className={input} value={item.pillar} onChange={(e) => save({ pillar: e.target.value as PillarId })}>{PILLARS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        <label className={label}>Topic<select className={input} value={item.topicId} onChange={(e) => save({ topicId: e.target.value })}><option value="">Choose a topic…</option>{b.allTopics.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select></label>
        <label className={label}>How sure can we be?<select className={input} value={item.ev} onChange={(e) => save({ ev: Number(e.target.value) as Evidence })}>{([1, 2, 3, 4, 5] as Evidence[]).map((k) => <option key={k} value={k}>{EVIDENCE[k].k}</option>)}</select></label>
        <label className={label}>Effort prompt<input className={input} value={item.prompt} onChange={(e) => save({ prompt: e.target.value })} placeholder="A question to write about afterwards" /></label>
        <label className={`${label} md:col-span-2`}>The mechanism, in brief<textarea className={`${input} min-h-20 py-2`} value={item.mechanism} onChange={(e) => save({ mechanism: e.target.value })} /></label>
        <div className="flex flex-wrap items-center gap-4 md:col-span-2">
          {b.asCurator
            ? <button type="button" className={btn.primary} onClick={() => save({ ready: !item.ready })}>{item.ready ? "Marked ready · undo" : "Ready for the editor"}</button>
            : <button type="button" className={btn.primary} onClick={publish}>Publish to Classes</button>}
          <span className="text-[13px] text-muted">{b.asCurator ? "Curators prepare; the editor publishes." : "It appears in Classes straight away, credited to its channel."}</span>
        </div>
      </section>
    </div>
  );
}

/** The class's thumbnail, made with the thumbnail maker and kept with the queued lecture. */
function ThumbSection({ item, save }: { item: QueueItem; save: (p: Partial<QueueItem>) => void }) {
  const [open, setOpen] = useState(false);
  const start = () => blankThumb({ title: item.title, pillar: item.pillar, people: item.speakers.map((n) => newPerson(n)) });
  return (
    <section className="border border-line p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h4 className="font-serif text-xl">The thumbnail</h4>
        <button type="button" className={btn.outline} onClick={() => { if (!item.thumb) save({ thumb: start() }); setOpen(!open); }}>{open ? "Close the thumbnail maker" : item.thumb ? "Edit the thumbnail" : "Make the thumbnail"}</button>
      </div>
      {open && item.thumb && <div className="mt-5"><ThumbnailMaker value={item.thumb} onChange={(t) => save({ thumb: t })} fileName={item.title} editorial /></div>}
    </section>
  );
}

/** The thumbnail maker on its own (Lectures → Thumbnails). */
export function ThumbnailsPanel() {
  const b = useBench();
  const t = b.thumbDraft ?? blankThumb({ title: "Can we trust our memories?", pillar: "psychology", people: ["Amara Okafor", "James Whitlock", "Lena Sørensen"].map((n) => newPerson(n)) });
  return (
    <div className="flex flex-col gap-4">
      <ThumbnailMaker value={t} onChange={(x) => b.set(() => ({ thumbDraft: x }))} fileName={t.title} editorial />
      <button type="button" className={`${btn.quiet} self-start`} onClick={() => b.set(() => ({ thumbDraft: null }))}>Start again</button>
    </div>
  );
}

"use client";
// My Studio, open beside a work or class (docs/ARCHITECTURE.md §9.5, §9). Migrated from the first prototype's notebook.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { type Format, type PillarId } from "@/lib/content";
import { progressOf, useStudio } from "@/lib/studio";
import { clock } from "./Player";
import { btn } from "./ui";

type Rec = { stop: () => void };
type SpeechRec = { lang: string; continuous: boolean; interimResults: boolean; start: () => void; stop: () => void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null };

/** Shrink a photo so it can be kept in this browser. */
async function shrink(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  const img = new Image();
  await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; });
  const scale = Math.min(1, 900 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * scale);
  c.height = Math.round(img.height * scale);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(url);
  return c.toDataURL("image/jpeg", 0.8);
}

export default function StudioPanel({ itemId, pillarName, t, mark, focus }: {
  itemId: string; pillar: PillarId; pillarName: string; t: number; mark: number; focus: number;
}) {
  const { notes, addNote, say } = useStudio();
  const [mode, setMode] = useState<Format>("Write");
  const [draft, setDraft] = useState("");
  const [poem, setPoem] = useState("");
  const [sketch, setSketch] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [rec, setRec] = useState<Rec | null>(null);
  const [secs, setSecs] = useState(0);
  const [voiceUrl, setVoiceUrl] = useState<string | null>(null);
  const [heard, setHeard] = useState("");
  const [hasVoice, setHasVoice] = useState(false);
  const [msg, setMsg] = useState("");
  const write = useRef<HTMLTextAreaElement>(null);
  const tick = useRef<number | undefined>(undefined);
  const stamp = clock(t);

  // "Mark this moment": drop the time into the writing.
  useEffect(() => {
    if (!mark) return;
    setMode("Write");
    setDraft((d) => (d && !d.endsWith("\n") ? d + "\n" : d) + `[${clock(t)}] `);
    setTimeout(() => write.current?.focus(), 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mark]);
  useEffect(() => {
    if (!focus) return;
    setMode("Write");
    setTimeout(() => { write.current?.focus(); write.current?.scrollIntoView({ block: "center", behavior: "smooth" }); }, 0);
  }, [focus]);
  useEffect(() => () => window.clearInterval(tick.current), []);

  const startRec = async () => {
    setSecs(0); setVoiceUrl(null); setHeard("");
    tick.current = window.setInterval(() => setSecs((s) => s + 1), 1000);
    let mr: MediaRecorder | null = null;
    let sr: SpeechRec | null = null;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mr = new MediaRecorder(stream);
      const parts: Blob[] = [];
      mr.ondataavailable = (e) => parts.push(e.data);
      mr.onstop = () => { setVoiceUrl(URL.createObjectURL(new Blob(parts, { type: mr?.mimeType || "audio/webm" }))); stream.getTracks().forEach((x) => x.stop()); };
      mr.start();
    } catch { mr = null; }
    // The browser's own speech recognition writes the words (Chrome, Edge, Safari). Never sent to us.
    const SR = (window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec });
    const Ctor = SR.SpeechRecognition ?? SR.webkitSpeechRecognition;
    if (Ctor) {
      try {
        sr = new Ctor();
        sr.lang = "en-GB"; sr.continuous = true; sr.interimResults = false;
        sr.onresult = (e) => setHeard(Array.from(e.results).map((r) => r[0].transcript).join(" ").trim());
        sr.start();
      } catch { sr = null; }
    }
    setRec({ stop: () => { if (mr && mr.state !== "inactive") mr.stop(); try { sr?.stop(); } catch { /* already stopped */ } } });
  };
  const stopRec = () => { window.clearInterval(tick.current); rec?.stop(); setRec(null); setHasVoice(true); };

  const keep = () => {
    let body = "", title = "", extra: { img?: string; dur?: string } = {};
    if (mode === "Write") { body = draft.trim(); if (!body) return setMsg("Write a line or two first. Even a single sentence counts."); }
    if (mode === "Poem") { body = poem.trim(); if (!body) return setMsg("Begin with a single line."); }
    if (mode === "Sketch") { if (!sketch) return setMsg("Add a photo of your sketch first."); body = caption.trim() || "Untitled plate"; extra = { img: sketch }; }
    if (mode === "Voice Note") { if (!hasVoice) return setMsg("Record a thought first."); body = heard || "(No transcript: this browser can’t write speech down.)"; extra = { dur: clock(Math.max(secs, 1)) }; }
    title = body.split("\n")[0].replace(/^\[\d+:\d+(:\d+)?\]\s*/, "").slice(0, 60) || mode;
    const before = progressOf(notes).classmate;
    const note = addNote({ format: mode, title, body, workId: itemId, stamp, ...extra });
    const after = progressOf([note, ...notes]).classmate;
    setDraft(""); setPoem(""); setSketch(null); setCaption(""); setHasVoice(false); setVoiceUrl(null); setHeard("");
    setMsg(`Kept in My Studio · tagged at ${stamp}. Only you can see it.`);
    if (!before && after) say("You’re now a Classmate: you can share notes in The Commons and write letters.");
  };

  const mine = notes.filter((n) => n.workId === itemId).slice(0, 3);
  const tabs: Format[] = ["Write", "Poem", "Sketch", "Voice Note"];

  return (
    <aside aria-label="My Studio" className="flex min-w-0 flex-col gap-5 border border-line bg-sheet p-5 shadow-[0_18px_40px_-28px_rgba(24,24,27,0.25)] sm:p-7 lg:sticky lg:top-24">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-serif text-[26px] font-normal">My Studio</h2>
        <span className="text-xs tabular-nums text-muted">at {stamp}</span>
      </div>
      <div className="flex gap-5 overflow-x-auto border-b border-line" role="tablist" aria-label="Format">
        {tabs.map((k) => (
          <button key={k} type="button" role="tab" aria-selected={mode === k} onClick={() => { setMode(k); setMsg(""); }}
            className={`-mb-px whitespace-nowrap border-b-2 pb-2.5 pt-1.5 text-sm font-medium ${mode === k ? "border-green text-green" : "border-transparent text-muted hover:text-ink"}`}>
            {k}
          </button>
        ))}
      </div>

      {mode === "Write" && (
        <textarea ref={write} aria-label="Write" value={draft} onChange={(e) => setDraft(e.target.value)}
          placeholder="What are you noticing? Write in your own words…"
          className="lined min-h-64 w-full resize-y border-0 bg-transparent p-0 font-serif text-lg" />
      )}
      {mode === "Poem" && (
        <textarea aria-label="Poem" value={poem} onChange={(e) => setPoem(e.target.value)} placeholder={"Begin a line.\nLet it break where it wants to."}
          className="min-h-64 w-full resize-y border-0 bg-transparent py-3 text-center font-serif text-xl leading-[1.75]" />
      )}
      {mode === "Sketch" && (
        <div className="flex flex-col gap-3.5">
          {!sketch ? (
            <label className="plate flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-1.5 border border-dashed border-[#c9c5bc] p-4 text-center">
              <input type="file" accept="image/*" className="sr-only"
                onChange={async (e) => { const f = e.target.files?.[0]; if (f) setSketch(await shrink(f)); }} />
              <span className="font-serif text-[19px]">Add a photo of your sketch</span>
              <span className="text-xs text-muted">It will be framed like a plate in a gallery</span>
            </label>
          ) : (
            <>
              <div className="border border-line bg-card px-5 pb-3 pt-5 shadow-[0_10px_24px_-18px_rgba(24,24,27,0.35)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sketch} alt="Your sketch" className="mx-auto max-h-72 object-contain" />
                <div className="kicker mt-3 text-center !font-normal">Plate · {pillarName}</div>
              </div>
              <input aria-label="Caption" value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Caption: what were you looking at?"
                className="border-0 border-b border-line bg-transparent py-2 text-center font-serif text-[17px] italic" />
              <button type="button" className={`${btn.quiet} self-center text-xs`} onClick={() => setSketch(null)}>Choose a different image</button>
            </>
          )}
        </div>
      )}
      {mode === "Voice Note" && (
        <div className="flex min-h-56 flex-col justify-center gap-4">
          {!rec && !hasVoice && (
            <div className="flex flex-col items-center gap-3 text-center">
              <button type="button" onClick={startRec} aria-label="Start recording" className="flex h-[76px] w-[76px] items-center justify-center rounded-full bg-green">
                <span className="h-5 w-5 rounded-full bg-paper" />
              </button>
              <div className="font-serif text-[19px]">Speak your thought</div>
              <div className="text-[13px] text-muted">One tap to begin. Tagged at {stamp}.</div>
            </div>
          )}
          {rec && (
            <div className="flex flex-col items-center gap-3" aria-live="polite">
              <div className="flex items-center gap-2.5 tabular-nums"><span className="pulse h-2.5 w-2.5 rounded-full bg-[#a33a2b]" />Listening · {clock(secs)}</div>
              <button type="button" onClick={stopRec} className="min-h-11 rounded-[2px] bg-ink px-6 text-sm font-medium text-paper">Stop</button>
            </div>
          )}
          {hasVoice && !rec && (
            <div className="flex flex-col gap-3">
              {voiceUrl ? <audio controls src={voiceUrl} className="w-full" /> : <p className="text-center text-xs text-muted">Microphone unavailable here. Your words are kept if the browser heard them.</p>}
              <div className="border border-line bg-card px-4 py-3 font-serif">{heard || <span className="text-muted">No transcript: this browser can’t write speech down (for example Firefox).</span>}</div>
              <button type="button" className={`${btn.quiet} self-center text-xs`} onClick={() => { setHasVoice(false); setVoiceUrl(null); setHeard(""); }}>Record again</button>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-muted">Tagged {pillarName} · {stamp}</span>
        <button type="button" className={btn.primary} onClick={keep}>Keep this note</button>
      </div>
      <div aria-live="polite">{msg && <div className="bg-wash px-3 py-2.5 text-[13px] text-green">{msg}</div>}</div>

      <div className="border-t border-line pt-4">
        <div className="mb-2.5 flex items-baseline justify-between">
          <span className="kicker">Your notes on this</span>
          <Link href="/studio" className="text-xs text-green hover:text-ink">Open My Studio →</Link>
        </div>
        {mine.length === 0 && <p className="text-[13px] text-muted">Nothing yet. Notes stay private unless you choose to share them.</p>}
        {mine.map((n) => (
          <div key={n.id} className="flex items-baseline gap-3 border-b border-line2 py-2.5">
            <span className="min-w-[72px] text-[11px] font-semibold text-green">{n.format}</span>
            <span className="flex-1 truncate font-serif text-[15px]">{n.title}</span>
            <span className="text-[11px] text-muted">{n.stamp ?? ""}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}

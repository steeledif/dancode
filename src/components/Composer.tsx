"use client";
// Writing a note: Write, Poem, Sketch or Voice Note. Used by the pop-up and by the panel beside a work.
// The unfinished note is kept (in the Studio's draft) until it's kept or cleared.
import { useEffect, useRef, useState } from "react";
import { CLASSES, SHARED, WORKS, pillarOf, type Format } from "@/lib/content";
import { progressOf, useStudio } from "@/lib/studio";
import { useBench } from "@/lib/bench";
import { clock } from "./Player";
import { btn } from "./ui";
import SensePrompt from "./SensePrompt";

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

/** Everything a note can be about: works, classes and shared notes. */
function useLinkOptions() {
  const bench = useBench();
  return [
    ...Object.values(WORKS).map((w) => ({ id: w.id, title: w.title, group: "Editorial works" })),
    ...bench.allClasses.filter((c) => !c.comingSoon).map((c) => ({ id: c.id, title: c.title, group: "Classes" })),
    ...SHARED.map((n) => ({ id: n.id, title: n.title, group: "Shared notes" })),
  ];
}
export function titleOf(id: string, all?: { id: string; title: string }[]) {
  return WORKS[id]?.title ?? CLASSES.find((c) => c.id === id)?.title ?? SHARED.find((n) => n.id === id)?.title ?? all?.find((o) => o.id === id)?.title ?? "";
}

export default function Composer({ t, mark = 0, focus = 0, fixedLink }: {
  /** The video moment, on a work or class page. */ t?: number; mark?: number; focus?: number;
  /** On a work page, the note is always about that work. */ fixedLink?: string;
}) {
  const { notes, addNote, say, draft, setDraft, clearDraft, here } = useStudio();
  const options = useLinkOptions();
  const [rec, setRec] = useState<Rec | null>(null);
  const [secs, setSecs] = useState(0);
  const [voiceUrl, setVoiceUrl] = useState<string | null>(null);
  const [heard, setHeard] = useState("");
  const [hasVoice, setHasVoice] = useState(false);
  const [msg, setMsg] = useState("");
  const write = useRef<HTMLTextAreaElement>(null);
  const tick = useRef<number | undefined>(undefined);
  const mode = draft.mode;
  const stamp = t !== undefined ? clock(t) : undefined;
  const started = !!(draft.text || draft.poem || draft.sketch || draft.caption || hasVoice);
  // What the note is about: fixed on a work page; otherwise where it was started, or the page you're on.
  const linkId = fixedLink ?? (draft.linkId !== undefined ? draft.linkId : here?.id ?? null);
  const linkTitle = linkId ? titleOf(linkId, options) : "";
  const linkPillar = linkId ? (WORKS[linkId]?.pillar ?? CLASSES.find((c) => c.id === linkId)?.pillar ?? SHARED.find((n) => n.id === linkId)?.pillar) : undefined;

  // Remember where a note was started, so it stays linked there if you move page.
  useEffect(() => {
    if (!fixedLink && started && draft.linkId === undefined) setDraft({ linkId: here?.id ?? null });
  }, [started, fixedLink, draft.linkId, here, setDraft]);

  useEffect(() => {
    if (!mark) return;
    setDraft({ mode: "Write", text: (draft.text && !draft.text.endsWith("\n") ? draft.text + "\n" : draft.text) + `[${clock(t ?? 0)}] ` });
    setTimeout(() => write.current?.focus(), 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mark]);
  useEffect(() => {
    if (!focus) return;
    setDraft({ mode: "Write" });
    setTimeout(() => { write.current?.focus(); write.current?.scrollIntoView({ block: "center", behavior: "smooth" }); }, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    let body = "", extra: { img?: string; dur?: string } = {};
    if (mode === "Write") { body = draft.text.trim(); if (!body) return setMsg("Write a line or two first. Even a single sentence counts."); }
    if (mode === "Poem") { body = draft.poem.trim(); if (!body) return setMsg("Begin with a single line."); }
    if (mode === "Sketch") { if (!draft.sketch) return setMsg("Add a photo of your sketch first."); body = draft.caption.trim() || "Untitled plate"; extra = { img: draft.sketch }; }
    if (mode === "Voice Note") { if (!hasVoice) return setMsg("Record a thought first."); body = heard || "(No transcript: this browser can’t write speech down.)"; extra = { dur: clock(Math.max(secs, 1)) }; }
    const title = body.split("\n")[0].replace(/^\[\d+:\d+(:\d+)?\]\s*/, "").slice(0, 60) || mode;
    const before = progressOf(notes).classmate;
    const note = addNote({ format: mode, title, body, workId: linkId ?? "", stamp, ...extra });
    const after = progressOf([note, ...notes]).classmate;
    clearDraft(); setHasVoice(false); setVoiceUrl(null); setHeard("");
    setMsg(`Kept in My Studio${stamp ? ` · tagged at ${stamp}` : ""}. Only you can see it.`);
    if (!before && after) say("You’re now a Classmate: you can share notes in The Commons and write letters.");
  };

  const tabs: Format[] = ["Write", "Poem", "Sketch", "Voice Note"];
  return (
    <div className="flex flex-col gap-4">
      {!fixedLink && (
        <label className="flex flex-col gap-1 text-xs font-medium text-ink2">About
          <select className="min-h-10 border border-line bg-card px-2 text-sm font-normal" value={linkId ?? ""}
            onChange={(e) => setDraft({ linkId: e.target.value || null })}>
            <option value="">Not about anything in particular</option>
            {["Editorial works", "Classes", "Shared notes"].map((g) => (
              <optgroup key={g} label={g}>{options.filter((o) => o.group === g).map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}</optgroup>
            ))}
          </select>
        </label>
      )}
      <div className="flex gap-5 overflow-x-auto border-b border-line" role="tablist" aria-label="Kind of note">
        {tabs.map((k) => (
          <button key={k} type="button" role="tab" aria-selected={mode === k} onClick={() => { setDraft({ mode: k }); setMsg(""); }}
            className={`-mb-px whitespace-nowrap border-b-2 pb-2.5 pt-1.5 text-sm font-medium ${mode === k ? "border-green text-green" : "border-transparent text-muted hover:text-ink"}`}>
            {k}
          </button>
        ))}
      </div>

      {mode === "Write" && (
        <textarea ref={write} aria-label="Write" value={draft.text} onChange={(e) => setDraft({ text: e.target.value })}
          placeholder="What are you noticing? Write in your own words…"
          className="lined min-h-56 w-full resize-y border-0 bg-transparent p-0 font-serif text-lg" />
      )}
      {mode === "Write" && <SensePrompt text={draft.text} onAdd={(w) => setDraft({ text: draft.text.replace(/\s+$/, "") + w })} />}
      {mode === "Poem" && (
        <textarea aria-label="Poem" value={draft.poem} onChange={(e) => setDraft({ poem: e.target.value })} placeholder={"Begin a line.\nLet it break where it wants to."}
          className="min-h-56 w-full resize-y border-0 bg-transparent py-3 text-center font-serif text-xl leading-[1.75]" />
      )}
      {mode === "Sketch" && (
        <div className="flex flex-col gap-3">
          {!draft.sketch ? (
            <label className="plate flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-1.5 border border-dashed border-[#c9c5bc] p-4 text-center">
              <input type="file" accept="image/*" className="sr-only"
                onChange={async (e) => { const f = e.target.files?.[0]; if (f) setDraft({ sketch: await shrink(f) }); }} />
              <span className="font-serif text-[19px]">Add a photo of your sketch</span>
              <span className="text-xs text-muted">It will be framed like a plate in a gallery</span>
            </label>
          ) : (
            <>
              <div className="border border-line bg-card px-5 pb-3 pt-5 shadow-[0_10px_24px_-18px_rgba(24,24,27,0.35)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={draft.sketch} alt="Your sketch" className="mx-auto max-h-64 object-contain" />
                {linkPillar && <div className="kicker mt-3 text-center !font-normal">Plate · {pillarOf(linkPillar).name}</div>}
              </div>
              <input aria-label="Caption" value={draft.caption} onChange={(e) => setDraft({ caption: e.target.value })} placeholder="Caption: what were you looking at?"
                className="border-0 border-b border-line bg-transparent py-2 text-center font-serif text-[17px] italic" />
              <button type="button" className={`${btn.quiet} self-center text-xs`} onClick={() => setDraft({ sketch: null })}>Choose a different image</button>
            </>
          )}
        </div>
      )}
      {mode === "Voice Note" && (
        <div className="flex min-h-48 flex-col justify-center gap-4">
          {!rec && !hasVoice && (
            <div className="flex flex-col items-center gap-3 text-center">
              <button type="button" onClick={startRec} aria-label="Start recording" className="flex h-[76px] w-[76px] items-center justify-center rounded-full bg-green">
                <span className="h-5 w-5 rounded-full bg-paper" />
              </button>
              <div className="font-serif text-[19px]">Speak your thought</div>
              <div className="text-[13px] text-muted">One tap to begin.{stamp ? ` Tagged at ${stamp}.` : ""}</div>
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
        <span className="text-xs text-muted">
          {linkTitle ? <>About “{linkTitle}”</> : "Free-standing note"}{stamp ? ` · ${stamp}` : ""}
        </span>
        <span className="flex items-center gap-3">
          {started && <button type="button" className="text-xs text-muted underline underline-offset-4" onClick={() => { clearDraft(); setHasVoice(false); setMsg(""); }}>Clear</button>}
          <button type="button" className={btn.primary} onClick={keep}>Keep this note</button>
        </span>
      </div>
      <div aria-live="polite">{msg && <div className="bg-wash px-3 py-2.5 text-[13px] text-green">{msg}</div>}</div>
    </div>
  );
}

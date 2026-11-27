import { useCallback, useEffect, useRef, useState } from "react";
import { BY, FOLIOS, SEED, type Entry, type Folio, type Lecture } from "./data";

export type View = "home" | "lecture" | "classroom" | "folios" | "notebook";
export type NbMode = "write" | "poem" | "sketch" | "voice";

export type State = {
  view: View; homeTab: "editorial" | "library"; fTopic: string; fPillar: string;
  curId: string; vMode: "intro" | "full"; t: number; playing: boolean; prev: View;
  nbMode: NbMode; draft: string; poem: string; sketchUrl: string | null; caption: string;
  rec: boolean; recSec: number; voiceUrl: string | null; voiceLen: number; hasVoice: boolean; voiceView: "audio" | "text";
  vis: "private" | "public"; flash: string; entries: Entry[]; cited: Record<string, boolean>;
  mPlay: boolean; mPct: number; folioFmt: string; folioSel: string; folios: Folio[];
  qDraft: string; qs: { text: string }[]; qHint: string;
};

const START: State = {
  view: "home", homeTab: "editorial", fTopic: "all", fPillar: "all", curId: "his-end", vMode: "intro", t: 0, playing: false, prev: "home",
  nbMode: "write", draft: "", poem: "", sketchUrl: null, caption: "", rec: false, recSec: 0, voiceUrl: null, voiceLen: 0, hasVoice: false, voiceView: "audio",
  vis: "private", flash: "", entries: SEED, cited: {}, mPlay: false, mPct: 0, folioFmt: "All", folioSel: "f1", folios: FOLIOS, qDraft: "", qs: [], qHint: "",
};

/** Testing settings from the design, read from the address: ?speed=1..60 and ?publish=1..20. */
function setting(name: string, def: number, min: number, max: number) {
  const v = Number(new URLSearchParams(window.location.search).get(name));
  return Number.isFinite(v) && v >= min && v <= max ? v : def;
}
const SPEED = setting("speed", 1, 1, 60);
const NEED = setting("publish", 5, 1, 20);

/** Seconds as mm:ss. */
export const clock = (sec: number) => {
  const s = Math.max(0, Math.floor(sec));
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
};

const MARGIN_VOICE_SECONDS = 102; // 1:42

export function useStore() {
  const [s, setS] = useState<State>(START);
  const set = useCallback((p: Partial<State> | ((x: State) => Partial<State>)) =>
    setS((x) => ({ ...x, ...(typeof p === "function" ? p(x) : p) })), []);
  const ref = useRef(s);
  ref.current = s;

  const cur: Lecture = BY[s.curId];
  const dur = s.vMode === "intro" ? 180 : cur.mins * 60;

  // Lecture playback and the Community Margin voice note tick every 250 ms.
  useEffect(() => {
    const iv = setInterval(() => {
      setS((x) => {
        let n = x;
        if (x.playing) {
          const d = x.vMode === "intro" ? 180 : BY[x.curId].mins * 60;
          const t = x.t + 0.25 * SPEED;
          n = { ...n, ...(t >= d ? { t: d, playing: false } : { t }) };
        }
        if (x.mPlay) {
          const p = x.mPct + (0.25 / MARGIN_VOICE_SECONDS) * 100;
          n = { ...n, ...(p >= 100 ? { mPlay: false, mPct: 0 } : { mPct: p }) };
        }
        return n;
      });
    }, 250);
    return () => clearInterval(iv);
  }, []);

  const flashTimer = useRef<number>();
  const flash = useCallback((m: string) => {
    set({ flash: m });
    clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => set({ flash: "" }), 4200);
  }, [set]);

  const go = (view: View) => { set({ view }); window.scrollTo(0, 0); };
  const open = (id: string, mode?: "intro" | "full") => {
    set((x) => ({ view: "lecture", curId: id, vMode: mode || "intro", t: 0, playing: false, prev: x.view === "lecture" ? x.prev : x.view }));
    window.scrollTo(0, 0);
  };
  const toggleCite = (id: string) => set((x) => ({ cited: { ...x.cited, [id]: !x.cited[id] } }));

  const stats = () => {
    const e = s.entries;
    const subj = new Set(e.map((x) => x.pillar)).size, fm = new Set(e.map((x) => x.fmt)).size;
    return { n: e.length, need: NEED, subj, fm, ok: e.length >= NEED && subj >= 2 && fm >= 2 };
  };

  // Voice notes: record from the microphone if allowed, else a sample stands in.
  const media = useRef<{ mr: MediaRecorder | null; tick?: number }>({ mr: null });
  useEffect(() => () => clearInterval(media.current.tick), []);
  const startRec = async () => {
    set({ rec: true, recSec: 0, voiceUrl: null });
    media.current.tick = window.setInterval(() => set((x) => ({ recSec: x.recSec + 1 })), 1000);
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(st);
      const ch: Blob[] = [];
      mr.ondataavailable = (e) => ch.push(e.data);
      mr.onstop = () => {
        set({ voiceUrl: URL.createObjectURL(new Blob(ch, { type: mr.mimeType || "audio/webm" })) });
        st.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      media.current.mr = mr;
    } catch {
      media.current.mr = null;
    }
  };
  const stopRec = () => {
    clearInterval(media.current.tick);
    const mr = media.current.mr;
    if (mr && mr.state !== "inactive") mr.stop();
    set((x) => ({ rec: false, hasVoice: true, voiceLen: Math.max(x.recSec, 1), voiceView: "audio" }));
  };

  const transcript = `“${cur.take}” — that’s the line I want to remember from ${cur.speaker}. I’m going to try it this week in one small, specific way, and come back here to note what changed.`;

  const save = () => {
    const x = ref.current, st = stats();
    const fmts: Record<NbMode, string> = { write: "Write", poem: "Poem", sketch: "Sketch", voice: "Voice Note" };
    const e: Entry = { id: "e" + Date.now(), fmt: fmts[x.nbMode], pillar: cur.pillar, lecture: cur.title, stamp: clock(x.t), date: "Today", vis: x.vis, body: "" };
    if (x.nbMode === "write") { if (!x.draft.trim()) return flash("Write a line or two first — even a single sentence counts."); e.body = x.draft.trim(); }
    if (x.nbMode === "poem") { if (!x.poem.trim()) return flash("Begin with a single line."); e.body = x.poem.trim(); }
    if (x.nbMode === "sketch") { if (!x.sketchUrl) return flash("Add an image of your sketch first."); e.img = x.sketchUrl; e.body = x.caption.trim() || "Untitled plate"; }
    if (x.nbMode === "voice") { if (!x.hasVoice) return flash("Record a thought first."); e.audio = x.voiceUrl; e.body = transcript; e.len = clock(x.voiceLen); }
    const pub = x.vis === "public" && st.ok;
    e.vis = pub ? "public" : "private";
    const upd: Partial<State> = { entries: [e, ...x.entries], draft: "", poem: "", sketchUrl: null, caption: "", hasVoice: false, voiceUrl: null };
    if (pub) {
      upd.folios = [{
        id: e.id, fmt: e.fmt, who: "You", pillar: e.pillar, lecture: e.lecture, date: "Today",
        title: e.fmt === "Sketch" ? e.body : "From my notebook", excerpt: e.body.slice(0, 110),
        body: e.fmt === "Sketch" ? "" : e.body, caption: e.body, img: e.img, len: e.len,
      }, ...x.folios];
    }
    set(upd);
    flash(pub ? `Kept and published to Open Folios · tagged at ${e.stamp}` : `Kept in your Private Sanctuary · tagged at ${e.stamp}`);
  };

  const citeFields = (id: string, who: string) => {
    const c = !!s.cited[id];
    return {
      onCite: () => toggleCite(id), cited: c,
      citeLabel: c ? "Cited in My Notebook" : "Cite in My Notebook",
      citeNote: c ? `Recorded. ${who} will receive a private note that their work was cited.` : "Citations are private and never counted publicly.",
    };
  };

  return { s, set, cur, dur, go, open, stats, flash, save, startRec, stopRec, transcript, citeFields };
}

export type Store = ReturnType<typeof useStore>;

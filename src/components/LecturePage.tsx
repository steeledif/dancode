import type { MouseEvent } from "react";
import { BY } from "../data";
import { clock, type Store, type View } from "../store";
import NotebookPanel from "./NotebookPanel";

const BACK: Partial<Record<View, string>> = {
  home: "Back to Home", classroom: "Back to The Classroom", folios: "Back to Open Folios", notebook: "Back to My Notebook",
};

export default function LecturePage({ st }: { st: Store }) {
  const { s, set, cur: c, dur: d, go, open } = st;
  const fin = s.t >= d;
  const fr = BY[c.link];
  const togglePlay = () => set((x) => (fin ? { t: 0, playing: true } : { playing: !x.playing }));
  const onScrub = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    set({ t: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * d });
  };
  const pct = Math.min(100, (s.t / d) * 100);

  return (
    <main className="wrap" style={{ maxWidth: 1320, paddingTop: 28 }}>
      <button onClick={() => go(s.prev || "home")} style={{ background: "none", border: "none", padding: 0, fontSize: 13, color: "var(--muted)", marginBottom: 28 }}>
        ← {BACK[s.prev] || "Back"}
      </button>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 48, alignItems: "flex-start" }}>
        <div style={{ flex: "1.45 1 min(560px, 100%)", minWidth: 0, display: "flex", flexDirection: "column", gap: 22 }}>
          <div>
            <div className="kicker green" style={{ marginBottom: 10 }}>{c.pillar} · {c.topic}</div>
            <h1 className="serif" style={{ fontWeight: 400, fontSize: "clamp(30px,4vw,44px)", lineHeight: 1.08, letterSpacing: "-0.01em", margin: "0 0 8px" }}>{c.title}</h1>
            <div style={{ fontSize: 14, color: "var(--muted)" }}>{c.speaker} · {c.role}</div>
          </div>
          <div className="seg">
            <button className={s.vMode === "intro" ? "on" : ""} aria-pressed={s.vMode === "intro"} onClick={() => set({ vMode: "intro", t: 0, playing: false })}>3-Min Intro</button>
            <button className={s.vMode === "full" ? "on" : ""} aria-pressed={s.vMode === "full"} onClick={() => set({ vMode: "full", t: 0, playing: false })}>Full Lecture · {c.dur}</button>
          </div>

          <div className={"video" + (fin ? " done" : "")}>
            <div className="video-label">{(s.vMode === "intro" ? "3-min intro" : "full lecture") + " — " + c.title.toLowerCase()}</div>
            {!s.playing && !fin && (
              <button onClick={togglePlay} aria-label="Play" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: "none" }}>
                <span className="play-ring" aria-hidden="true">▶</span>
              </button>
            )}
            {s.playing && (
              <button onClick={togglePlay} aria-label="Pause" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-start", justifyContent: "flex-end", padding: 18, background: "none", border: "none" }}>
                <span className="mono" style={{ fontSize: 12, color: "var(--green-pale)" }}>● playing</span>
              </button>
            )}
            {fin && (
              <div className="reflect-veil">
                <div className="reflect-card">
                  <div className="kicker">Before anything else</div>
                  <div className="serif pretty" style={{ fontSize: "clamp(20px,2.4vw,27px)", lineHeight: 1.3 }}>{c.reflect}</div>
                  <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                    <button className="btn btn-primary" style={{ padding: "11px 18px" }}
                      onClick={() => set((x) => ({ nbMode: "write", draft: (x.draft ? x.draft + "\n\n" : "") + c.reflect + "\n— " }))}>Answer in my notebook</button>
                    <button className="btn btn-outline" style={{ padding: "11px 18px", fontWeight: 400 }} onClick={() => set({ t: 0, playing: true })}>Watch again</button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button onClick={togglePlay} className="btn-outline" style={{ padding: "7px 14px", borderRadius: 2, fontSize: 13, fontWeight: 500, minWidth: 76, minHeight: 36 }}>
              {fin ? "Replay" : s.playing ? "Pause" : "Play"}
            </button>
            <div onClick={onScrub} role="slider" tabIndex={0} aria-label="Position" aria-valuemin={0} aria-valuemax={Math.round(d)} aria-valuenow={Math.round(s.t)} aria-valuetext={clock(s.t)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") set((x) => ({ t: Math.min(d, x.t + 10) }));
                if (e.key === "ArrowLeft") set((x) => ({ t: Math.max(0, x.t - 10) }));
              }}
              style={{ flex: 1, height: 24, display: "flex", alignItems: "center", cursor: "pointer" }}>
              <div style={{ flex: 1, height: 3, background: "var(--line)", position: "relative" }}>
                <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: pct + "%", background: "var(--green)" }} />
              </div>
            </div>
            <span style={{ fontSize: 13, color: "var(--muted)", fontVariantNumeric: "tabular-nums", minWidth: 96, textAlign: "right" }}>{clock(s.t)} / {clock(d)}</span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 28, paddingTop: 20, borderTop: "1px solid var(--line)" }}>
            <div>
              <div className="kicker" style={{ marginBottom: 10 }}>Why it matters</div>
              <p className="pretty" style={{ margin: "0 0 12px", color: "var(--ink-2)" }}>{c.why}</p>
              <p className="serif" style={{ margin: 0, fontStyle: "italic", fontSize: 18, lineHeight: 1.45 }}>“{c.take}”</p>
            </div>
            <button className="card-btn" onClick={() => open(fr.id)} style={{ padding: 20, display: "flex", flexDirection: "column", gap: 8, alignSelf: "start" }}>
              <span className="kicker green">A connected idea in The Frontier</span>
              <span className="serif" style={{ fontSize: 20, lineHeight: 1.2 }}>{fr.title}</span>
              <span style={{ fontSize: 13, color: "var(--ink-2)" }}>{fr.take}</span>
              <span style={{ fontSize: 12, color: "var(--muted)" }}>{fr.speaker} · {fr.dur} →</span>
            </button>
          </div>
        </div>

        <NotebookPanel st={st} />
      </div>
    </main>
  );
}

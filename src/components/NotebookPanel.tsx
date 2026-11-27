import { clock, type NbMode, type Store } from "../store";
import { Checks, StillPlayer, entryPreview, usePrivacy } from "./shared";

const MODES: [string, NbMode][] = [["Write", "write"], ["Poem", "poem"], ["Sketch", "sketch"], ["Voice Note", "voice"]];

export default function NotebookPanel({ st }: { st: Store }) {
  const { s, set, cur: c, go, save, startRec, stopRec, transcript } = st;
  const stamp = clock(s.t);
  const priv = usePrivacy(st);
  const hasVoice = s.hasVoice && !s.rec;

  return (
    <aside className="nb-panel" aria-label="My Commonplace Notebook">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
        <h2 className="serif" style={{ fontWeight: 400, fontSize: 26, margin: 0 }}>My Commonplace Notebook</h2>
        <span style={{ fontSize: 12, color: "var(--muted)", fontVariantNumeric: "tabular-nums" }}>at {stamp}</span>
      </div>
      <div className="nb-tabs" role="tablist">
        {MODES.map(([label, k]) => (
          <button key={k} role="tab" aria-selected={s.nbMode === k} className={s.nbMode === k ? "on" : ""} onClick={() => set({ nbMode: k })}>{label}</button>
        ))}
      </div>

      {s.nbMode === "write" && (
        <textarea aria-label="Write" value={s.draft} onChange={(e) => set({ draft: e.target.value })} placeholder="What are you noticing? Write in your own words…" className="lined" />
      )}
      {s.nbMode === "poem" && (
        <textarea aria-label="Poem" value={s.poem} onChange={(e) => set({ poem: e.target.value })} placeholder={"Begin a line.\nLet it break where it wants to."}
          style={{ width: "100%", minHeight: 256, resize: "vertical", border: "none", background: "transparent", textAlign: "center", fontFamily: "var(--serif)", fontSize: 20, lineHeight: 1.75, padding: "12px 0" }} />
      )}
      {s.nbMode === "sketch" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {!s.sketchUrl ? (
            <label className="sketch-ph" style={{ border: "1px dashed #c9c5bc", flexDirection: "column", gap: 6, cursor: "pointer", textAlign: "center", padding: 16, fontFamily: "var(--sans)" }}>
              <input type="file" accept="image/*" className="sr-only"
                onChange={(e) => { const f = e.target.files && e.target.files[0]; if (f) set({ sketchUrl: URL.createObjectURL(f) }); }} />
              <span className="serif" style={{ fontSize: 19, color: "var(--ink)" }}>Add a photo of your sketch</span>
              <span style={{ fontSize: 12, color: "var(--muted)" }}>It will be framed like a plate in a gallery</span>
            </label>
          ) : (
            <>
              <div style={{ background: "var(--card)", border: "1px solid var(--line)", padding: "22px 22px 14px", boxShadow: "0 10px 24px -18px rgba(24,24,27,0.35)" }}>
                <div role="img" aria-label="Your sketch" style={{ width: "100%", height: 280, backgroundColor: "#f4f2ec", backgroundImage: `url(${s.sketchUrl})`, backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat" }} />
                <div className="kicker" style={{ textAlign: "center", fontWeight: 400, marginTop: 14 }}>Plate · {c.pillar}</div>
              </div>
              <input aria-label="Caption" value={s.caption} onChange={(e) => set({ caption: e.target.value })} placeholder="Caption — what were you looking at?"
                style={{ border: "none", borderBottom: "1px solid var(--line)", background: "transparent", padding: "8px 0", fontFamily: "var(--serif)", fontStyle: "italic", fontSize: 17, textAlign: "center" }} />
              <button className="btn-link" style={{ alignSelf: "center" }} onClick={() => set({ sketchUrl: null })}>Choose a different image</button>
            </>
          )}
        </div>
      )}
      {s.nbMode === "voice" && (
        <div style={{ minHeight: 220, display: "flex", flexDirection: "column", gap: 16, justifyContent: "center" }}>
          {!s.rec && !s.hasVoice && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
              <button onClick={startRec} aria-label="Start recording" style={{ width: 76, height: 76, borderRadius: "50%", background: "var(--green)", border: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ width: 20, height: 20, borderRadius: "50%", background: "var(--paper)" }} />
              </button>
              <div className="serif" style={{ fontSize: 19 }}>Speak your thought</div>
              <div className="small-muted">One tap to begin. Tagged at {stamp}.</div>
            </div>
          )}
          {s.rec && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 15, fontVariantNumeric: "tabular-nums" }} aria-live="polite">
                <span className="pulse" style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--rec)", animation: "bicPulse 1.2s ease-in-out infinite" }} />
                Listening · {clock(s.recSec)}
              </div>
              <button onClick={stopRec} className="btn" style={{ background: "var(--ink)", color: "var(--paper)", border: "none", padding: "11px 22px" }}>Stop</button>
            </div>
          )}
          {hasVoice && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="seg" style={{ alignSelf: "center" }}>
                <button className={s.voiceView === "audio" ? "on" : ""} aria-pressed={s.voiceView === "audio"} style={{ padding: "7px 14px", fontSize: 12.5 }} onClick={() => set({ voiceView: "audio" })}>Audio Player</button>
                <button className={s.voiceView === "text" ? "on" : ""} aria-pressed={s.voiceView === "text"} style={{ padding: "7px 14px", fontSize: 12.5 }} onClick={() => set({ voiceView: "text" })}>Transcribed Text</button>
              </div>
              {s.voiceView === "audio" && (s.voiceUrl ? <audio controls src={s.voiceUrl} style={{ width: "100%" }} /> : (
                <>
                  <StillPlayer len={clock(s.voiceLen)} />
                  <div style={{ fontSize: 12, color: "var(--muted)", textAlign: "center" }}>Microphone unavailable here — a sample recording stands in.</div>
                </>
              ))}
              {s.voiceView === "text" && (
                <div className="serif" style={{ fontSize: 17, lineHeight: 1.6, background: "var(--card)", border: "1px solid var(--line)", padding: "16px 18px" }}>{transcript}</div>
              )}
              <button className="btn-link" style={{ alignSelf: "center" }} onClick={() => set({ hasVoice: false, voiceUrl: null })}>Record again</button>
            </div>
          )}
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span style={{ fontSize: 12, color: "var(--muted)" }}>Tagged {c.pillar} · {stamp}</span>
        <button className="btn btn-primary" style={{ padding: "10px 20px" }} onClick={save}>Keep this entry</button>
      </div>
      <div aria-live="polite">
        {s.flash && <div style={{ fontSize: 13, color: "var(--green)", background: "var(--green-wash)", padding: "10px 12px" }}>{s.flash}</div>}
      </div>

      <div style={{ borderTop: "1px solid var(--line)", paddingTop: 18, display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="seg" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", alignSelf: "stretch" }}>
          {priv.tabs.map((p) => (
            <button key={p.label} className={p.on ? "on" : ""} aria-pressed={p.on} style={{ padding: "10px 8px" }} onClick={p.onClick}>{p.label}</button>
          ))}
        </div>
        <p className="pretty" style={{ margin: 0, fontSize: 13, color: "var(--ink-2)", lineHeight: 1.5 }}>{priv.note}</p>
        <Checks checks={priv.checks} />
      </div>

      <div style={{ borderTop: "1px solid var(--line)", paddingTop: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
          <span className="kicker">Lately in your notebook</span>
          <button onClick={() => go("notebook")} style={{ background: "none", border: "none", padding: 0, fontSize: 12, color: "var(--green)" }}>Open all →</button>
        </div>
        {s.entries.slice(0, 3).map((e) => (
          <div key={e.id} style={{ padding: "10px 0", borderBottom: "1px solid var(--line-soft)", display: "flex", gap: 12, alignItems: "baseline" }}>
            <span style={{ fontSize: 11, color: "var(--green)", fontWeight: 600, minWidth: 72 }}>{e.fmt}</span>
            <span className="serif" style={{ fontSize: 15, flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{entryPreview(e)}</span>
            <span style={{ fontSize: 11, color: "var(--muted)" }}>{e.stamp}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}

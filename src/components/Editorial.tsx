import { BY, CHAPTERS, MARGIN } from "../data";
import type { Store } from "../store";

export default function Editorial({ st }: { st: Store }) {
  const { s, set, open, go, citeFields } = st;

  return (
    <main className="wrap">
      <div style={{ maxWidth: 760, marginBottom: 48 }}>
        <div className="kicker" style={{ marginBottom: 16 }}>Issue No. 04 · November 2026 · Week 4 of 4</div>
        <h1 className="serif" style={{ fontWeight: 400, fontSize: "clamp(40px,6vw,68px)", lineHeight: 1.02, letterSpacing: "-0.02em", margin: "0 0 20px" }}>The Architecture of Endurance</h1>
        <p className="serif pretty" style={{ fontSize: 21, lineHeight: 1.5, color: "var(--ink-2)", margin: 0 }}>
          How do muscles, minds, cathedrals, and ideas learn to last? This month we follow one question through all six pillars — from the cell to the centuries — and ask what it would take to build something durable in our own lives.
        </p>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 56, alignItems: "flex-start" }}>
        <div style={{ flex: "2.2 1 min(560px, 100%)", minWidth: 0, display: "flex", flexDirection: "column", gap: 56 }}>
          <article style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <button className="video" onClick={() => open("his-end", "intro")} aria-label="Watch the 3-minute Doorway intro"
              style={{ border: "none", padding: 0, width: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ position: "absolute", top: 20, left: 20, background: "var(--paper)", color: "var(--ink)", fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 600, padding: "6px 10px" }}>The Doorway · 3 min</span>
              <span className="mono" style={{ position: "absolute", bottom: 20, left: 20, fontSize: 12, color: "#8e8c84" }}>doorway video — cathedral stonework at dawn</span>
              <span className="play-ring" style={{ width: 76, height: 76, fontSize: 22 }} aria-hidden="true">▶</span>
            </button>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "space-between", alignItems: "flex-end" }}>
              <div style={{ flex: "1 1 min(360px, 100%)" }}>
                <h2 className="serif" style={{ fontWeight: 400, fontSize: 32, lineHeight: 1.15, margin: "0 0 8px" }}>Why Some Things Last</h2>
                <p className="pretty" style={{ margin: "0 0 6px", color: "var(--ink-2)", maxWidth: 560 }}>A short, gentle start. Three minutes on how medieval builders planned for walls they would never see finished — and what that asks of us.</p>
                <div className="small-muted">Dr. Imogen Hartley · Architectural historian</div>
              </div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <button className="btn btn-primary" onClick={() => open("his-end", "intro")}>Watch 3-Min Intro</button>
                <button className="btn btn-outline" onClick={() => open("his-end", "full")}>Enter Full Lecture · 58 min</button>
              </div>
            </div>
          </article>

          <section>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: "1px solid var(--ink)", paddingBottom: 12, marginBottom: 4, gap: 12, flexWrap: "wrap" }}>
              <h3 className="serif" style={{ fontWeight: 400, fontSize: 26, margin: 0 }}>Four Weekly Chapters</h3>
              <span className="small-muted">Six pillars, one question</span>
            </div>
            {CHAPTERS.map((ch) => (
              <div key={ch.w} className="chapter">
                <div>
                  <div className="kicker" style={{ letterSpacing: "0.14em" }}>{ch.w}</div>
                  <div style={{ fontSize: 12, color: ch.status === "This week" ? "var(--green)" : "var(--muted)", marginTop: 6, fontWeight: 500 }}>{ch.status}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: "var(--green)", fontWeight: 500, marginBottom: 4 }}>{ch.pillars}</div>
                  <h4 className="serif" style={{ fontWeight: 400, fontSize: 24, margin: "0 0 8px", lineHeight: 1.2 }}>{ch.title}</h4>
                  <p className="pretty" style={{ margin: "0 0 16px", color: "var(--ink-2)", maxWidth: 620 }}>{ch.desc}</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                    {ch.ids.map((id) => {
                      const it = BY[id];
                      return (
                        <button key={id} className="card-btn" onClick={() => open(id)} style={{ padding: "10px 14px", display: "flex", flexDirection: "column", gap: 2 }}>
                          <span className="serif" style={{ fontSize: 16 }}>{it.title}</span>
                          <span style={{ fontSize: 12, color: "var(--muted)" }}>{it.pillar} · {it.speaker} · {it.dur}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </section>

          <button className="session-band" onClick={() => go("classroom")}>
            <span style={{ flex: "1 1 min(360px, 100%)", display: "block" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 11, letterSpacing: "0.16em", textTransform: "uppercase", fontWeight: 500, marginBottom: 12, color: "var(--green-pale)" }}>
                <span className="dot pulse" style={{ background: "#9fd3b0" }} />The Classroom · In session now
              </span>
              <span className="serif" style={{ display: "block", fontSize: 30, lineHeight: 1.15, marginBottom: 8 }}>What Makes a Thing Last?</span>
              <span style={{ display: "block", fontSize: 14, color: "var(--green-pale)" }}>This month's seminar with Dr. Imogen Hartley and Community Fellow Rowan Achebe</span>
            </span>
            <span style={{ border: "1px solid var(--paper)", padding: "12px 20px", fontSize: 14, fontWeight: 500 }}>Take a seat →</span>
          </button>
        </div>

        <aside className="margin-col">
          <div className="kicker" style={{ marginBottom: 8 }}>The Community Margin</div>
          <p className="serif" style={{ fontStyle: "italic", fontSize: 17, color: "var(--ink-2)", margin: "0 0 28px", lineHeight: 1.45 }}>Three pieces members made in response to this month's issue, chosen by the editors.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
            {MARGIN.map((m) => {
              const cf = citeFields(m.id, m.who);
              return (
                <div key={m.id} style={{ display: "flex", flexDirection: "column", gap: 12, paddingBottom: 32, borderBottom: "1px solid var(--line)" }}>
                  <div style={{ fontSize: 12, color: "var(--green)", fontWeight: 500 }}>{m.meta}</div>
                  {m.type === "sketch" && (
                    <div style={{ background: "var(--card)", border: "1px solid var(--line)", padding: 14 }}>
                      <div className="sketch-ph">member sketch — pencil study</div>
                    </div>
                  )}
                  <div className="serif" style={{ fontSize: 21, lineHeight: 1.2 }}>{m.title}</div>
                  {m.type === "sketch" && <div className="serif" style={{ fontStyle: "italic", fontSize: 15, color: "var(--ink-2)" }}>{m.caption}</div>}
                  {m.type === "poem" && <div className="serif" style={{ fontSize: 17, lineHeight: 1.65, whiteSpace: "pre-line", color: "var(--ink-poem)" }}>{m.body}</div>}
                  {m.type === "voice" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <button onClick={() => set((x) => ({ mPlay: !x.mPlay }))} aria-label={s.mPlay ? "Pause voice note" : "Play voice note"}
                          style={{ width: 40, height: 40, borderRadius: "50%", border: "1px solid var(--ink)", background: s.mPlay ? "var(--ink)" : "transparent", color: s.mPlay ? "var(--paper)" : "var(--ink)", fontSize: 12, flexShrink: 0 }}>
                          {s.mPlay ? "❚❚" : "▶"}
                        </button>
                        <div style={{ flex: 1, height: 2, background: "var(--line)", position: "relative" }}>
                          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: s.mPct + "%", background: "var(--green)" }} />
                        </div>
                        <span style={{ fontSize: 12, color: "var(--muted)", fontVariantNumeric: "tabular-nums" }}>{m.len}</span>
                      </div>
                      <div className="serif" style={{ fontStyle: "italic", fontSize: 15, color: "var(--ink-2)", lineHeight: 1.5 }}>“{m.body}”</div>
                    </div>
                  )}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                    <span className="small-muted">{m.who}</span>
                    <button className={"cite" + (cf.cited ? " on" : "")} aria-pressed={cf.cited} onClick={cf.onCite}>{cf.citeLabel}</button>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="small-muted" style={{ margin: "20px 0 0" }}>Citations are private. The maker receives a quiet note that their work travelled into someone's notebook.</p>
        </aside>
      </div>
    </main>
  );
}

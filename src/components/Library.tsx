import { LIB, PILLARS, TOPICS } from "../data";
import type { Store } from "../store";

export default function Library({ st }: { st: Store }) {
  const { s, set, open } = st;
  const all = s.fPillar === "all";
  const topics = TOPICS.filter((t) => s.fTopic === "all" || t.k === s.fTopic);
  const hasFilter = s.fTopic !== "all" || s.fPillar !== "all";

  const chips = (label: string, value: string, items: { k: string; n: string }[], key: "fTopic" | "fPillar", allLabel: string) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }} role="group" aria-label={label}>
      <span style={{ width: 64, fontSize: 12, color: "var(--muted)" }}>{label}</span>
      {[{ k: "all", n: allLabel }, ...items].map((c) => (
        <button key={c.k} className={"chip" + (value === c.k ? " on" : "")} aria-pressed={value === c.k} onClick={() => set({ [key]: c.k })}>{c.n}</button>
      ))}
    </div>
  );

  return (
    <main className="wrap">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 32, justifyContent: "space-between", alignItems: "flex-end", marginBottom: 36 }}>
        <div style={{ maxWidth: 640 }}>
          <div className="kicker" style={{ marginBottom: 14 }}>Free-roam · 6 pillars × 4 topics</div>
          <h1 className="h-page" style={{ fontSize: "clamp(36px,5vw,56px)" }}>The Living Library</h1>
          <p className="lede">Wander at your own pace. Read across a row to see one human question from six angles, or down a column to follow a single field.</p>
        </div>
        {hasFilter && (
          <button onClick={() => set({ fTopic: "all", fPillar: "all" })} style={{ background: "none", border: "none", borderBottom: "1px solid var(--ink)", padding: "0 0 2px", fontSize: 14 }}>Show everything</button>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14, padding: "20px 0", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)", marginBottom: 40 }}>
        {chips("Topic", s.fTopic, TOPICS, "fTopic", "All topics")}
        {chips("Pillar", s.fPillar, PILLARS, "fPillar", "All pillars")}
      </div>

      <div style={{ overflowX: "auto" }}>
        <div style={{ minWidth: all ? 1080 : 0, display: "flex", flexDirection: "column", gap: 48 }}>
          {all && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(6,minmax(0,1fr))", gap: 14, borderBottom: "1px solid var(--ink)", paddingBottom: 12, marginBottom: -24 }}>
              {PILLARS.map((p) => (
                <button key={p.k} onClick={() => set({ fPillar: p.k })} style={{ background: "none", border: "none", padding: 0, textAlign: "left" }}>
                  <div className="serif" style={{ fontSize: 19 }}>{p.n}</div>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>{p.d}</div>
                </button>
              ))}
            </div>
          )}
          {topics.map((t) => (
            <section key={t.k}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 20px", alignItems: "baseline", marginBottom: 16 }}>
                <h2 className="serif" style={{ fontWeight: 400, fontSize: 26, margin: 0 }}>{t.n}</h2>
                <span style={{ color: "var(--muted)", fontSize: 14 }}>{t.blurb}</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: all ? "repeat(6,minmax(0,1fr))" : "minmax(0,520px)", gap: 14 }}>
                {LIB.filter((e) => e.t === t.k && (all || e.p === s.fPillar)).map((e) => (
                  <button key={e.id} className="card-btn" onClick={() => open(e.id)}
                    style={{ padding: "18px 16px 16px", display: "flex", flexDirection: "column", gap: 10, minHeight: 248 }}>
                    <span style={{ fontSize: 10.5, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--green)", fontWeight: 600 }}>{e.pillar}</span>
                    <span className="serif pretty" style={{ fontSize: 19, lineHeight: 1.2 }}>{e.title}</span>
                    <span style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.4 }}>{e.speaker}<br />{e.role}</span>
                    <span className="pretty" style={{ fontSize: 13.5, color: "var(--ink-2)", lineHeight: 1.45, flex: 1 }}>{e.take}</span>
                    <span style={{ fontSize: 12, color: "var(--muted)", borderTop: "1px solid var(--line)", paddingTop: 10, width: "100%" }}>3-Min Intro · {e.dur}</span>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
      <p className="serif" style={{ textAlign: "center", fontStyle: "italic", color: "var(--muted)", margin: "64px 0 0", fontSize: 17 }}>That's the whole library for this season. New lectures arrive with each issue.</p>
    </main>
  );
}

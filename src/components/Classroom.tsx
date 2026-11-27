import type { Store } from "../store";

const HOSTS = [
  { name: "Dr. Imogen Hartley", kind: "Scholar", badge: "Architectural historian", cam: "seminar camera — scholar",
    bio: "Has spent twenty years studying how medieval building crews organized work across generations. Author of this month’s Doorway lecture." },
  { name: "Rowan Achebe", kind: "Community Fellow", badge: "Community Fellow · since Issue No. 01", cam: "seminar camera — fellow",
    bio: "A civil engineer who earned the Fellowship through a year of steady study — forty-two notebook entries across five pillars, and a synthesis essay on bridges and patience." },
];
const ARC = [
  ["0:00", "Opening reflection", "Two minutes of quiet with tonight’s prompt", "Done"],
  ["0:10", "Dr. Hartley: the stonemason’s calendar", "How work was planned beyond a single lifetime", "Done"],
  ["0:35", "Rowan Achebe: what bridges remember", "A Fellow’s synthesis from Weeks 1–3", "Now"],
  ["1:10", "Your questions", "The hosts answer a handful together", "Next"],
];
const TABLE_QS = [
  { text: "If a cathedral took a hundred years, how did anyone keep the original intent alive?", who: "Asked by Lucía, a member studying History" },
  { text: "Is there a difference between enduring something and maintaining it?", who: "Asked by Kwame, a member studying Philosophy" },
];

export default function Classroom({ st }: { st: Store }) {
  const { s, set } = st;
  const submit = () => {
    const q = s.qDraft.trim();
    if (q.length < 12) return set({ qHint: "Take a moment — a full sentence helps the hosts understand what you’re reaching for." });
    set((x) => ({ qs: [...x.qs, { text: q }], qDraft: "", qHint: "Thank you. Your question is with the hosts." }));
  };
  const grid = { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))" } as const;

  return (
    <main className="wrap">
      <div style={{ maxWidth: 760, marginBottom: 40 }}>
        <div className="kicker green" style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <span className="dot pulse" style={{ background: "#2d6a4f" }} />In session · Thursday Seminar · Issue No. 04, Week 4
        </div>
        <h1 className="h-page">What Makes a Thing Last?</h1>
        <p className="lede">A seminar, not a stream. Listen, think, and offer one considered question. The hosts gather questions and answer the strongest together in the final twenty minutes.</p>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 48, alignItems: "flex-start" }}>
        <div style={{ flex: "1.5 1 min(560px, 100%)", minWidth: 0, display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ ...grid, gap: 12 }}>
            {HOSTS.map((h) => (
              <div key={h.name} className="video" style={{ aspectRatio: "4 / 3" }}>
                <div className="mono" style={{ position: "absolute", top: 14, left: 14, fontSize: 11, color: "#8e8c84" }}>{h.cam}</div>
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "14px 16px", background: "linear-gradient(transparent,rgba(24,24,27,0.85))", color: "var(--paper)" }}>
                  <div className="serif" style={{ fontSize: 19 }}>{h.name}</div>
                  <div style={{ fontSize: 12, color: "#cfcdc6" }}>{h.badge}</div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ ...grid, gap: 28 }}>
            {HOSTS.map((h) => (
              <div key={h.name}>
                <div className="kicker" style={{ marginBottom: 8 }}>{h.kind}</div>
                <div className="serif" style={{ fontSize: 21, marginBottom: 6 }}>{h.name}</div>
                <p className="pretty" style={{ margin: 0, fontSize: 14, color: "var(--ink-2)" }}>{h.bio}</p>
              </div>
            ))}
          </div>
          <div>
            <div className="kicker" style={{ paddingBottom: 10, borderBottom: "1px solid var(--ink)" }}>Tonight's arc · 90 minutes</div>
            {ARC.map(([time, title, note, state]) => (
              <div key={time} style={{ display: "grid", gridTemplateColumns: "72px minmax(0,1fr) auto", gap: 16, padding: "16px 0", borderBottom: "1px solid var(--line)", alignItems: "baseline" }}>
                <span style={{ fontSize: 13, color: "var(--muted)", fontVariantNumeric: "tabular-nums" }}>{time}</span>
                <div>
                  <div className="serif" style={{ fontSize: 18 }}>{title}</div>
                  <div className="small-muted">{note}</div>
                </div>
                <span style={{ fontSize: 12, fontWeight: 500, color: state === "Now" ? "var(--green)" : "var(--muted)" }}>{state}</span>
              </div>
            ))}
          </div>
        </div>

        <aside style={{ flex: "1 1 min(360px, 100%)", minWidth: 0, display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ background: "var(--green)", color: "var(--paper)", padding: 28 }}>
            <div className="kicker" style={{ color: "var(--green-pale)", marginBottom: 12 }}>Live reflection · sit with this for a minute</div>
            <div className="serif pretty" style={{ fontSize: 25, lineHeight: 1.3 }}>Think of something in your life you've kept going for more than a year. What is actually holding it up?</div>
          </div>
          <div style={{ background: "var(--sheet)", border: "1px solid var(--line)", padding: 24, display: "flex", flexDirection: "column", gap: 12 }}>
            <label htmlFor="q" className="serif" style={{ fontSize: 22 }}>Submit a Thoughtful Question</label>
            <p className="small-muted" style={{ margin: 0 }}>One or two sentences is plenty. Questions are read by the hosts, not ranked by the room.</p>
            <textarea id="q" value={s.qDraft} onChange={(e) => set({ qDraft: e.target.value, qHint: "" })} placeholder="I've been wondering…"
              style={{ minHeight: 110, resize: "vertical", border: "1px solid var(--line)", background: "var(--card)", padding: "12px 14px", fontFamily: "var(--serif)", fontSize: 17, lineHeight: 1.5 }} />
            <div aria-live="polite">{s.qHint && <div style={{ fontSize: 12.5, color: "var(--muted)" }}>{s.qHint}</div>}</div>
            <button className="btn btn-primary" style={{ alignSelf: "flex-end", padding: "10px 20px" }} onClick={submit}>Offer this question</button>
            {s.qs.length > 0 && (
              <div style={{ borderTop: "1px solid var(--line)", paddingTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
                {s.qs.map((q, i) => (
                  <div key={i}>
                    <div className="serif" style={{ fontSize: 16, lineHeight: 1.45 }}>{q.text}</div>
                    <div style={{ fontSize: 12, color: "var(--green)", marginTop: 2 }}>With the hosts for the closing discussion</div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div>
            <div className="kicker" style={{ marginBottom: 12 }}>On the table tonight</div>
            {TABLE_QS.map((q) => (
              <div key={q.text} style={{ padding: "14px 0", borderTop: "1px solid var(--line)" }}>
                <div className="serif" style={{ fontSize: 17, lineHeight: 1.45 }}>“{q.text}”</div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>{q.who}</div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}

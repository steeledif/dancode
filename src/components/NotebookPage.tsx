import { MARGIN } from "../data";
import type { Store } from "../store";
import { Checks, entryAlign, usePrivacy } from "./shared";

export default function NotebookPage({ st }: { st: Store }) {
  const { s, go } = st;
  const priv = usePrivacy(st);
  const all = [...MARGIN.map((m) => ({ id: m.id, title: m.title, who: m.who, meta: m.meta })), ...s.folios.map((f) => ({ id: f.id, title: f.title, who: f.who, meta: f.fmt + " · " + f.pillar }))];
  const citations = all.filter((x) => s.cited[x.id]).filter((x, i, a) => a.findIndex((y) => y.title === x.title) === i);

  return (
    <main className="wrap" style={{ maxWidth: 1080 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 32, justifyContent: "space-between", alignItems: "flex-end", marginBottom: 40 }}>
        <div style={{ maxWidth: 620 }}>
          <div className="kicker" style={{ marginBottom: 14 }}>Private Sanctuary</div>
          <h1 className="h-page">My Commonplace Notebook</h1>
          <p className="lede">Everything you've kept, in the order you kept it. This is a place for you first.</p>
        </div>
        <button className="btn btn-primary" onClick={() => go("lecture")}>Return to your lecture</button>
      </div>
      <div style={{ background: "var(--sheet)", border: "1px solid var(--line)", padding: "20px 24px", display: "flex", flexWrap: "wrap", gap: "12px 28px", alignItems: "center", marginBottom: 40 }}>
        <span className="serif" style={{ fontSize: 18, flex: "1 1 280px" }}>{priv.note}</span>
        <Checks checks={priv.checks} size={12.5} />
      </div>
      <div className="entry-grid">
        {s.entries.map((e) => (
          <div key={e.id} style={{ background: "var(--card)", border: "1px solid var(--line)", padding: 24, display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 600 }}>
              <span style={{ color: "var(--green)" }}>{e.fmt} · {e.pillar}</span>
              <span style={{ color: "var(--muted)", fontWeight: 500 }}>{e.vis === "public" ? "Published" : "Private"}</span>
            </div>
            {e.img && (
              <div style={{ background: "var(--sheet)", border: "1px solid var(--line)", padding: 12 }}>
                <div role="img" aria-label={e.body} style={{ width: "100%", height: 200, backgroundImage: `url(${e.img})`, backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat" }} />
              </div>
            )}
            {e.audio && <audio controls src={e.audio} style={{ width: "100%" }} />}
            <div className="serif" style={{ fontSize: 17, lineHeight: 1.6, whiteSpace: "pre-line", textAlign: entryAlign(e), fontStyle: e.fmt === "Sketch" ? "italic" : "normal" }}>{e.body}</div>
            <div style={{ fontSize: 12, color: "var(--muted)", marginTop: "auto", paddingTop: 10, borderTop: "1px solid var(--line-soft)" }}>“{e.lecture}” · at {e.stamp} · {e.date}</div>
          </div>
        ))}
      </div>
      <div>
        <div className="kicker" style={{ paddingBottom: 10, borderBottom: "1px solid var(--ink)" }}>Works you've cited</div>
        {citations.length === 0 && (
          <p className="serif" style={{ fontStyle: "italic", color: "var(--muted)", fontSize: 17 }}>Nothing yet. When a member's work stays with you, use “Cite in My Notebook” in the Community Margin or Open Folios.</p>
        )}
        {citations.map((c) => (
          <div key={c.id} style={{ display: "flex", justifyContent: "space-between", gap: 16, padding: "14px 0", borderBottom: "1px solid var(--line)", flexWrap: "wrap" }}>
            <span className="serif" style={{ fontSize: 18 }}>{c.title}</span>
            <span className="small-muted">{c.who} · {c.meta}</span>
          </div>
        ))}
      </div>
    </main>
  );
}

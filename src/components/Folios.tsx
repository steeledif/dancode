import type { Store } from "../store";
import { StillPlayer, entryAlign } from "./shared";

const FORMATS = ["All", "Essay", "Poem", "Sketch", "Voice Note"];

export default function Folios({ st }: { st: Store }) {
  const { s, set, citeFields } = st;
  const list = s.folios.filter((f) => s.folioFmt === "All" || f.fmt === s.folioFmt);
  const sel = s.folios.find((f) => f.id === s.folioSel) || s.folios[0];
  const cf = citeFields(sel.id, sel.who);

  return (
    <main className="wrap">
      <div style={{ maxWidth: 720, marginBottom: 32 }}>
        <div className="kicker" style={{ marginBottom: 14 }}>The reading room</div>
        <h1 className="h-page">Open Folios</h1>
        <p className="lede">Notebooks members have chosen to share — essays, poems, sketches, and spoken reflections. No scores, no rankings. If something moves you, cite it.</p>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 32, paddingBottom: 20, borderBottom: "1px solid var(--line)" }} role="group" aria-label="Format">
        {FORMATS.map((k) => (
          <button key={k} className={"chip" + (s.folioFmt === k ? " on" : "")} aria-pressed={s.folioFmt === k} onClick={() => set({ folioFmt: k })}>
            {k === "All" ? "All works" : k + "s"}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 40, alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 min(380px, 100%)", minWidth: 0, display: "flex", flexDirection: "column" }}>
          {list.map((f) => {
            const on = f.id === sel.id;
            return (
              <button key={f.id} className={"folio-row" + (on ? " on" : "")} aria-current={on ? "true" : undefined} onClick={() => set({ folioSel: f.id })}>
                <span className="kicker green" style={{ letterSpacing: "0.14em" }}>{f.fmt} · {f.pillar}</span>
                <span className="serif" style={{ fontSize: 22, lineHeight: 1.2 }}>{f.title}</span>
                <span style={{ fontSize: 14, color: "var(--ink-2)", lineHeight: 1.5 }}>{f.excerpt}</span>
                <span style={{ fontSize: 12, color: "var(--muted)" }}>{f.who} · {f.date}</span>
              </button>
            );
          })}
        </div>
        <article className="folio-read">
          <div className="kicker green">{sel.fmt} · {sel.pillar}</div>
          <h2 className="serif" style={{ fontWeight: 400, fontSize: "clamp(28px,3vw,38px)", lineHeight: 1.1, margin: 0 }}>{sel.title}</h2>
          <div className="small-muted">{sel.who} · after “{sel.lecture}” · {sel.date}</div>
          {sel.fmt === "Sketch" && (
            <div style={{ background: "var(--card)", border: "1px solid var(--line)", padding: "20px 20px 12px" }}>
              {sel.img
                ? <div role="img" aria-label={sel.title} style={{ width: "100%", height: 340, backgroundImage: `url(${sel.img})`, backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat" }} />
                : <div className="sketch-ph">member sketch plate</div>}
              <div className="serif" style={{ textAlign: "center", fontStyle: "italic", fontSize: 15, color: "var(--ink-2)", marginTop: 12 }}>{sel.caption}</div>
            </div>
          )}
          {sel.fmt === "Voice Note" && (
            <>
              <StillPlayer len={sel.len} />
              <div className="kicker">Transcribed</div>
            </>
          )}
          <div className="serif pretty" style={{ fontSize: 18, lineHeight: 1.7, whiteSpace: "pre-line", textAlign: entryAlign(sel), color: "var(--ink-poem)" }}>{sel.body}</div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", borderTop: "1px solid var(--line)", paddingTop: 18, marginTop: 6 }}>
            <span style={{ fontSize: 12.5, color: "var(--muted)", maxWidth: 300 }} aria-live="polite">{cf.citeNote}</span>
            <button className={"cite" + (cf.cited ? " on" : "")} aria-pressed={cf.cited} style={{ padding: "10px 16px", fontSize: 13 }} onClick={cf.onCite}>{cf.citeLabel}</button>
          </div>
        </article>
      </div>
    </main>
  );
}

import type { Entry } from "../data";
import type { Store } from "../store";

/** Private / Publish switch, its note and the three progress checks. */
export function usePrivacy(st: Store) {
  const { s, set, stats, flash } = st;
  const x = stats();
  const unlocked = x.ok;
  const note = unlocked
    ? s.vis === "public"
      ? "New entries will be shared in Open Folios. You can always keep a single entry private by switching back."
      : "You’ve built a real body of work. Sharing to Open Folios is open to you whenever you’re ready."
    : `Sharing opens once you’ve built a small body of work — ${x.need} entries across at least 2 subjects and 2 formats. Begin with yourself; it makes what you share later mean more.`;
  const checks: [string, boolean][] = [
    [`${Math.min(x.n, x.need)} of ${x.need} entries`, x.n >= x.need],
    [`${x.subj} subject${x.subj === 1 ? "" : "s"}`, x.subj >= 2],
    [`${x.fm} format${x.fm === 1 ? "" : "s"}`, x.fm >= 2],
  ];
  const tabs = [
    { label: "Private Sanctuary", on: s.vis === "private", onClick: () => set({ vis: "private" }) },
    {
      label: unlocked ? "Publish to Open Folios" : "Publish to Open Folios · soon",
      on: s.vis === "public" && unlocked,
      onClick: () => (unlocked ? set({ vis: "public" }) : flash("Open Folios opens once your notebook has a little more range — keep going, you’re close.")),
    },
  ];
  return { note, checks, tabs };
}

export function Checks({ checks, size = 12 }: { checks: [string, boolean][]; size?: number }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 18px" }}>
      {checks.map(([label, ok]) => (
        <span key={label} style={{ fontSize: size, color: ok ? "var(--green)" : "var(--muted)", display: "flex", alignItems: "center", gap: 6 }}>
          <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: "50%", border: `1px solid ${ok ? "var(--green)" : "var(--muted)"}`, background: ok ? "var(--green)" : "transparent" }} />
          {label}
          <span className="sr-only">{ok ? " (done)" : " (not yet)"}</span>
        </span>
      ))}
    </div>
  );
}

export const entryPreview = (e: Entry) => e.body.split("\n")[0];
export const entryAlign = (e: { fmt: string }): "center" | "left" => (e.fmt === "Poem" ? "center" : "left");

/** A voice note with no real recording: a still player bar. */
export function StillPlayer({ len }: { len?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, background: "var(--card)", border: "1px solid var(--line)", padding: "12px 14px" }}>
      <span aria-hidden="true" style={{ width: 32, height: 32, borderRadius: "50%", border: "1px solid var(--ink)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, paddingLeft: 2, flexShrink: 0 }}>▶</span>
      <div style={{ flex: 1, height: 2, background: "var(--line)" }} />
      <span style={{ fontSize: 12, color: "var(--muted)", fontVariantNumeric: "tabular-nums" }}>{len}</span>
    </div>
  );
}

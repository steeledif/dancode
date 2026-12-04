// Share cards (owner, 4 Dec 2026): the picture shown when a link is shared (WhatsApp, email, social media).
// Spine style: the pillar colour down the left, the title in Newsreader, the arch and six bricks of the logo.
import { ImageResponse } from "next/og";
import { PILLARS, type PillarId } from "@/lib/content";
import { INTER_600, NEWSREADER_400I, NEWSREADER_500 } from "./fonts";

export const OG_SIZE = { width: 1200, height: 630 };
const PAPER = "#F8F7F4", INK = "#1A1A18", GREEN = "#1B4332";

const bytes = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer;
function fonts() {
  return [
    { name: "Newsreader", data: bytes(NEWSREADER_500), weight: 500 as const, style: "normal" as const },
    { name: "Newsreader", data: bytes(NEWSREADER_400I), weight: 400 as const, style: "italic" as const },
    { name: "Inter", data: bytes(INTER_600), weight: 600 as const, style: "normal" as const },
  ];
}

function Mark({ size = 56 }: { size?: number }) {
  const w = size, arch = w * 0.75, wall = arch * 0.28;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: w }}>
      <div style={{ display: "flex", width: arch, height: arch * 1.05, borderTopLeftRadius: arch / 2, borderTopRightRadius: arch / 2, background: GREEN, alignItems: "flex-end", justifyContent: "center" }}>
        <div style={{ display: "flex", width: arch - wall * 2, height: arch * 1.05 - wall, borderTopLeftRadius: (arch - wall * 2) / 2, borderTopRightRadius: (arch - wall * 2) / 2, background: PAPER }} />
      </div>
      <div style={{ display: "flex", marginTop: w * 0.05 }}>{PILLARS.map((p) => <div key={p.id} style={{ width: w / 6, height: w * 0.09, background: p.colour }} />)}</div>
    </div>
  );
}

export async function card({ title, kicker, by, pillar }: { title: string; kicker?: string; by?: string; pillar?: PillarId }) {
  const p = PILLARS.find((x) => x.id === pillar);
  const colour = p?.colour ?? GREEN;
  const size = title.length > 70 ? 56 : title.length > 40 ? 66 : 78;
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: PAPER, color: INK, fontFamily: "Newsreader", fontWeight: 500, fontStyle: "normal" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", width: 96, background: colour, padding: "0 0 44px 0", alignItems: "center" }}>
          <div style={{ display: "flex", color: PAPER, fontFamily: "Inter", fontSize: 20, letterSpacing: 3, transform: "rotate(-90deg)", whiteSpace: "nowrap", width: 400, justifyContent: "flex-start", marginBottom: 190 }}>{(p?.short ?? "Best in Class").toUpperCase()}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "52px 64px 48px 64px" }}>
          <div style={{ display: "flex", fontFamily: "Inter", fontSize: 20, letterSpacing: 3, color: colour }}>{(kicker ?? "A civil medium").toUpperCase()}</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: size, lineHeight: 1.08, letterSpacing: -1 }}>{title}</div>
            {by && <div style={{ display: "flex", marginTop: 18, fontSize: 30, fontStyle: "italic", fontWeight: 400, color: "#5C5B55" }}>{by}</div>}
          </div>
          <div style={{ display: "flex", alignItems: "center" }}>
            <Mark size={50} />
            <div style={{ display: "flex", flexDirection: "column", marginLeft: 18 }}>
              <div style={{ display: "flex", fontSize: 32 }}>Best in Class</div>
              <div style={{ display: "flex", fontSize: 20, fontStyle: "italic", fontWeight: 400, color: "#5C5B55" }}>A civil medium</div>
            </div>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: fonts() },
  );
}

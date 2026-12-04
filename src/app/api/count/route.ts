// Anonymous counts for the owner's Numbers dashboard (owner, 4 Dec 2026; src/lib/counter.ts). Kept only once the
// database is connected (site_counts in "SQL Supabase/1-best-in-class.sql"); until then they are accepted and dropped.
import { NextResponse } from "next/server";

const KINDS = new Set(["visit", "page", "beat", "video_start", "video_finish", "watch", "note", "answer", "cite", "app_installed", "book_pdf", "event_interest", "club_join"]);
const str = (x: unknown, max: number) => (typeof x === "string" && x ? x.slice(0, max) : null);

export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (/bot|crawl|spider|preview|headless/i.test(req.headers.get("user-agent") ?? "")) return new NextResponse(null, { status: 204 });
  let b: { v?: unknown; k?: unknown; d?: Record<string, unknown> };
  try { const text = await req.text(); if (text.length > 2000) return new NextResponse(null, { status: 413 }); b = JSON.parse(text); } catch { return new NextResponse(null, { status: 400 }); }
  const kind = str(b.k, 20), visit = str(b.v, 64), d = b.d ?? {};
  if (!kind || !KINDS.has(kind) || !visit) return new NextResponse(null, { status: 400 });
  if (!url || !key) return new NextResponse(null, { status: 204 });
  const secs = typeof d.seconds === "number" && isFinite(d.seconds) ? Math.max(0, Math.min(21600, Math.round(d.seconds))) : null;
  const row = { visit, kind, path: str(d.path, 200), item: str(d.item, 120), pillar: str(d.pillar, 20), sub: str(d.kind, 120), seconds: secs, source: str(d.from, 20), device: str(d.device, 10) };
  try {
    await fetch(`${url}/rest/v1/site_counts`, { method: "POST", headers: { apikey: key, authorization: `Bearer ${key}`, "content-type": "application/json", prefer: "return=minimal" }, body: JSON.stringify(row) });
  } catch { /* counting never fails the visitor */ }
  return new NextResponse(null, { status: 204 });
}

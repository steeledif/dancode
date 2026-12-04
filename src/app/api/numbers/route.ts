// The owner's Numbers (owner, 4 Dec 2026): totals and averages from numbers_summary() in the database. Until accounts
// exist it is guarded by a private key (NUMBERS_KEY in Vercel, typed once on the Bench). With no database yet it says so,
// and the Bench shows sample figures, clearly marked.
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  const d = db(), guard = process.env.NUMBERS_KEY;
  const days = Math.max(1, Math.min(366, Number(new URL(req.url).searchParams.get("days")) || 30));
  if (!d) return NextResponse.json({ connected: false });
  if (!guard || req.headers.get("x-numbers-key") !== guard) return NextResponse.json({ connected: true, locked: true }, { status: 401 });
  try {
    const r = await fetch(`${d.url}/rest/v1/rpc/numbers_summary`, { method: "POST", headers: d.headers, body: JSON.stringify({ days }), cache: "no-store" });
    if (!r.ok) return NextResponse.json({ connected: true, error: `The database answered ${r.status}.` }, { status: 502 });
    return NextResponse.json({ connected: true, summary: await r.json() }, { headers: { "cache-control": "no-store" } });
  } catch { return NextResponse.json({ connected: true, error: "The database didn’t answer." }, { status: 502 }); }
}

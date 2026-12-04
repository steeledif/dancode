// The owner's Numbers (owner, 4 Dec 2026): totals and averages from numbers_summary() in the database. Until accounts
// exist it is guarded by a private key (NUMBERS_KEY in Vercel, typed once on the Bench). With no database yet it says so,
// and the Bench shows sample figures, clearly marked.
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY, guard = process.env.NUMBERS_KEY;
  const days = Math.max(1, Math.min(366, Number(new URL(req.url).searchParams.get("days")) || 30));
  if (!url || !key) return NextResponse.json({ connected: false });
  if (!guard || req.headers.get("x-numbers-key") !== guard) return NextResponse.json({ connected: true, locked: true }, { status: 401 });
  try {
    const r = await fetch(`${url}/rest/v1/rpc/numbers_summary`, { method: "POST", headers: { apikey: key, authorization: `Bearer ${key}`, "content-type": "application/json" }, body: JSON.stringify({ days }), cache: "no-store" });
    if (!r.ok) return NextResponse.json({ connected: true, error: `The database answered ${r.status}.` }, { status: 502 });
    return NextResponse.json({ connected: true, summary: await r.json() }, { headers: { "cache-control": "no-store" } });
  } catch { return NextResponse.json({ connected: true, error: "The database didn’t answer." }, { status: 502 }); }
}

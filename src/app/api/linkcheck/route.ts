// Health check for video links (owner, 4 Dec 2026). YouTube is checked through its public oEmbed address (no key, no
// daily allowance); other links with a light HEAD request. At most 25 links a time, and only http(s) addresses.
export const dynamic = "force-dynamic";

async function check(url: string): Promise<{ url: string; ok: boolean; why?: string }> {
  try {
    const u = new URL(url);
    if (!/^https?:$/.test(u.protocol)) return { url, ok: false, why: "Not a web address" };
    const yt = /(^|\.)youtube\.com$|(^|\.)youtu\.be$/.test(u.hostname);
    const target = yt ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}` : url;
    const r = await fetch(target, { method: yt ? "GET" : "HEAD", redirect: "follow", signal: AbortSignal.timeout(8000), headers: { "User-Agent": "BestInClass/1.0 (link check)" } });
    if (r.ok) return { url, ok: true };
    return { url, ok: false, why: yt ? (r.status === 401 || r.status === 403 ? "Can’t be shown on other sites" : "Removed or private") : `The site answered ${r.status}` };
  } catch { return { url, ok: false, why: "Couldn’t be reached" }; }
}

export async function POST(req: Request) {
  const { urls } = await req.json().catch(() => ({ urls: [] })) as { urls?: unknown };
  const list = (Array.isArray(urls) ? urls : []).filter((x): x is string => typeof x === "string").slice(0, 25);
  return Response.json({ results: await Promise.all(list.map(check)) });
}

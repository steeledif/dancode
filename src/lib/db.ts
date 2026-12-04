// The server's way into the shared Supabase database (one project for every site; "SQL Supabase/README.md").
// Supabase's new keys (sb_secret_… / sb_publishable_…) go in the apikey header only; the old JWT keys also went in
// Authorization. Works with either, and forgives a project URL pasted with /rest/v1/ on the end.
export function db() {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!raw || !key) return null;
  const url = raw.trim().replace(/\/+$/, "").replace(/\/rest\/v1$/, "");
  const headers: Record<string, string> = { apikey: key, "content-type": "application/json" };
  if (!key.startsWith("sb_")) headers.authorization = `Bearer ${key}`;
  return { url, headers };
}

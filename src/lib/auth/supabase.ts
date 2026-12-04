// Member sign-in (owner, 4 Dec 2026). Supabase Auth with email + password; one shared database for every site.
// Nothing here works until NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set (Vercel).
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export function authConfig() {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!raw || !key) return null;
  return { url: raw.trim().replace(/\/+$/, "").replace(/\/rest\/v1$/, ""), key: key.trim() };
}

/** The signed-in member's Supabase client (server only), or null when accounts aren't switched on. */
export async function serverAuth() {
  const c = authConfig();
  if (!c) return null;
  const store = await cookies();
  return createServerClient(c.url, c.key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => { try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* a page can't set cookies; the middleware does */ } },
    },
  });
}

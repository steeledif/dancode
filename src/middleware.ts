// Keeps a signed-in member's session fresh (Supabase Auth). Does nothing until accounts are switched on.
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function middleware(req: NextRequest) {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let res = NextResponse.next({ request: req });
  if (!raw || !key || !req.cookies.getAll().some((c) => c.name.startsWith("sb-"))) return res;
  const url = raw.trim().replace(/\/+$/, "").replace(/\/rest\/v1$/, "");
  const sb = createServerClient(url, key.trim(), {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  await sb.auth.getUser();
  return res;
}

export const config = { matcher: ["/((?!_next/static|_next/image|api/count|.*\\.(?:png|svg|jpg|webp|ico|txt|xml)$).*)"] };

// Where emailed links land (sign-up confirmation and password reset).
import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { serverAuth } from "@/lib/auth/supabase";
import { ensureMember } from "@/lib/auth/actions";

export async function GET(req: NextRequest) {
  const u = req.nextUrl, sb = await serverAuth();
  const n = u.searchParams.get("next") ?? "/studio";
  const next = n.startsWith("/") && !n.startsWith("//") ? n : "/studio";
  const code = u.searchParams.get("code"), token = u.searchParams.get("token_hash"), type = u.searchParams.get("type") as EmailOtpType | null;
  let ok = false;
  if (sb && code) ok = !(await sb.auth.exchangeCodeForSession(code)).error;
  else if (sb && token && type) ok = !(await sb.auth.verifyOtp({ type, token_hash: token })).error;
  if (!ok) return NextResponse.redirect(new URL("/account?expired=1", u));
  await ensureMember();
  return NextResponse.redirect(new URL(type === "recovery" ? "/account/new-password" : next, u));
}

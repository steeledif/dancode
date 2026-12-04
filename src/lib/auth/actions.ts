"use server";
// Sign-up, sign-in, sign-out and password reset (owner, 4 Dec 2026). Names and age band are checked here, never
// trusted from the browser; the profile and the Best in Class membership are made on first sign-in (ensureMember).
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { serverAuth } from "./supabase";

export type AuthState = { error?: string; ok?: string };
const OFF = "Accounts aren't switched on yet. Please try again soon.";
const PASSWORD_MIN = 8;

async function origin() {
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "https"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
}
const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const safeNext = (n: string) => (n.startsWith("/") && !n.startsWith("//") ? n : "/studio");

/** Makes the member's profile and their Best in Class membership the first time they're signed in. */
export async function ensureMember() {
  const sb = await serverAuth();
  if (!sb) return;
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return;
  const { data: p } = await sb.from("profiles").select("id").eq("id", user.id).maybeSingle();
  if (!p) {
    const m = user.user_metadata ?? {};
    const name = String(m.name ?? "").trim().slice(0, 80) || "Member";
    const age = m.age_band === "13-17" ? "13-17" : "18+";
    await sb.from("profiles").insert({ id: user.id, name, age_band: age });
  }
  await sb.from("memberships").upsert({ member_id: user.id, site: "bic", status: "joined" }, { onConflict: "member_id,site", ignoreDuplicates: true });
}

export async function signUp(_: AuthState, f: FormData): Promise<AuthState> {
  const sb = await serverAuth();
  if (!sb) return { error: OFF };
  const name = text(f, "name"), email = text(f, "email"), password = String(f.get("password") ?? ""), age = text(f, "age");
  if (!name || name.length > 80) return { error: "Please write your name (up to 80 letters)." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Please check your email address." };
  if (password.length < PASSWORD_MIN) return { error: `Your password needs at least ${PASSWORD_MIN} characters.` };
  if (age === "under-13") return { error: "Sorry, you need to be 13 or over to join Best in Class." };
  if (age !== "13-17" && age !== "18+") return { error: "Please choose your age group." };
  if (f.get("agree") !== "on") return { error: "Please agree to the Terms and the Privacy notice." };
  const { data, error } = await sb.auth.signUp({
    email, password,
    options: { data: { name, age_band: age }, emailRedirectTo: `${await origin()}/auth/confirm?next=/studio` },
  });
  if (error) return { error: error.message.includes("registered") ? "That email already has an account. Try signing in." : "Something went wrong. Please try again." };
  if (data.session) { await ensureMember(); redirect("/studio"); }
  return { ok: `Nearly there. We've sent a link to ${email}. Open it to finish joining.` };
}

export async function signIn(_: AuthState, f: FormData): Promise<AuthState> {
  const sb = await serverAuth();
  if (!sb) return { error: OFF };
  const { error } = await sb.auth.signInWithPassword({ email: text(f, "email"), password: String(f.get("password") ?? "") });
  if (error) return { error: error.message.includes("confirm") ? "Please open the link we emailed you first." : "That email and password don't match." };
  await ensureMember();
  redirect(safeNext(text(f, "next")));
}

export async function sendReset(_: AuthState, f: FormData): Promise<AuthState> {
  const sb = await serverAuth();
  if (!sb) return { error: OFF };
  const email = text(f, "email");
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Please write the email you joined with." };
  await sb.auth.resetPasswordForEmail(email, { redirectTo: `${await origin()}/auth/confirm?next=/account/new-password` });
  return { ok: `If ${email} has an account, a link to choose a new password is on its way.` };
}

export async function setNewPassword(_: AuthState, f: FormData): Promise<AuthState> {
  const sb = await serverAuth();
  if (!sb) return { error: OFF };
  const password = String(f.get("password") ?? "");
  if (password.length < PASSWORD_MIN) return { error: `Your password needs at least ${PASSWORD_MIN} characters.` };
  const { error } = await sb.auth.updateUser({ password });
  if (error) return { error: "That link has run out. Please ask for a new one." };
  redirect("/studio");
}

export async function signOut() {
  const sb = await serverAuth();
  if (sb) await sb.auth.signOut();
  redirect("/");
}

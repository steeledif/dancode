"use client";
// Sign in / Create account / Forgot password, on one page with tabs.
import { useActionState, useState } from "react";
import Link from "next/link";
import { signIn, signUp, sendReset, type AuthState } from "@/lib/auth/actions";
import { btn } from "@/components/ui";

const field = "mt-1 block min-h-11 w-full rounded-[2px] border border-line bg-paper px-3 text-base text-ink focus:border-ink focus:outline-none";
const label = "block text-sm font-medium text-ink";
type Tab = "in" | "new" | "reset";

function Note({ s }: { s: AuthState }) {
  if (s.error) return <p role="alert" data-testid="auth-error" className="rounded-[2px] border border-[#9A3412] bg-[#F2E9E3] px-3 py-2 text-sm text-[#7A2A0E]">{s.error}</p>;
  if (s.ok) return <p role="status" data-testid="auth-ok" className="rounded-[2px] border border-green bg-[#EAF0E4] px-3 py-2 text-sm text-ink">{s.ok}</p>;
  return null;
}

export default function AuthForms({ start, next }: { start: Tab; next: string }) {
  const [tab, setTab] = useState<Tab>(start);
  const [inS, inA, inP] = useActionState(signIn, {});
  const [upS, upA, upP] = useActionState(signUp, {});
  const [reS, reA, reP] = useActionState(sendReset, {});
  const tabBtn = (t: Tab, words: string) => (
    <button type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} data-testid={`auth-tab-${t}`}
      className={`min-h-11 flex-1 border-b-2 px-3 text-sm font-medium ${tab === t ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}>{words}</button>
  );
  return (
    <div className="mx-auto w-full max-w-md">
      {tab !== "reset" && <div role="tablist" className="mb-6 flex border-b border-line">{tabBtn("in", "Sign in")}{tabBtn("new", "Create account")}</div>}

      {tab === "in" && (
        <form action={inA} className="space-y-4" data-testid="auth-signin">
          <input type="hidden" name="next" value={next} />
          <label className={label}>Email<input name="email" type="email" autoComplete="email" required className={field} /></label>
          <label className={label}>Password<input name="password" type="password" autoComplete="current-password" required className={field} /></label>
          <Note s={inS} />
          <button disabled={inP} className={`${btn.primary} w-full`}>{inP ? "Signing in…" : "Sign in"}</button>
          <p className="text-center"><button type="button" onClick={() => setTab("reset")} className={`${btn.quiet} min-h-11`}>Forgot your password?</button></p>
        </form>
      )}

      {tab === "new" && (
        <form action={upA} className="space-y-4" data-testid="auth-signup">
          <label className={label}>Your name<span className="block text-xs font-normal text-muted">Other members see this.</span>
            <input name="name" autoComplete="name" maxLength={80} required className={field} /></label>
          <label className={label}>Email<input name="email" type="email" autoComplete="email" required className={field} /></label>
          <label className={label}>Password<span className="block text-xs font-normal text-muted">At least 8 characters.</span>
            <input name="password" type="password" autoComplete="new-password" minLength={8} required className={field} /></label>
          <fieldset>
            <legend className={label}>Your age</legend>
            <div className="mt-1 grid gap-2 sm:grid-cols-3">
              {[["18+", "18 or over"], ["13-17", "13 to 17"], ["under-13", "Under 13"]].map(([v, w]) => (
                <label key={v} className="flex min-h-11 items-center gap-2 rounded-[2px] border border-line px-3 text-sm text-ink has-[:checked]:border-ink">
                  <input type="radio" name="age" value={v} required data-testid={`auth-age-${v}`} />{w}</label>
              ))}
            </div>
          </fieldset>
          <label className="flex items-start gap-3 text-sm text-ink2">
            <input type="checkbox" name="agree" required className="mt-1 h-5 w-5 shrink-0" />
            <span>I agree to the <Link href="/terms" className="underline">Terms</Link> and have read the <Link href="/privacy" className="underline">Privacy notice</Link>.</span>
          </label>
          <Note s={upS} />
          <button disabled={upP} className={`${btn.primary} w-full`}>{upP ? "Creating your account…" : "Create my free account"}</button>
        </form>
      )}

      {tab === "reset" && (
        <form action={reA} className="space-y-4" data-testid="auth-reset">
          <h2 className="font-serif text-xl text-ink">Choose a new password</h2>
          <p className="text-sm text-ink2">Write the email you joined with. We&apos;ll send you a link to choose a new password.</p>
          <label className={label}>Email<input name="email" type="email" autoComplete="email" required className={field} /></label>
          <Note s={reS} />
          <button disabled={reP} className={`${btn.primary} w-full`}>{reP ? "Sending…" : "Send me a link"}</button>
          <p className="text-center"><button type="button" onClick={() => setTab("in")} className={`${btn.quiet} min-h-11`}>Back to sign in</button></p>
        </form>
      )}
    </div>
  );
}

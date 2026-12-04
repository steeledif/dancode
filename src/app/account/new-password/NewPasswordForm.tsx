"use client";
import { useActionState } from "react";
import { setNewPassword } from "@/lib/auth/actions";
import { btn } from "@/components/ui";

export default function NewPasswordForm() {
  const [s, act, pending] = useActionState(setNewPassword, {});
  return (
    <form action={act} className="mt-6 space-y-4">
      <label className="block text-sm font-medium text-ink">New password<span className="block text-xs font-normal text-muted">At least 8 characters.</span>
        <input name="password" type="password" autoComplete="new-password" minLength={8} required
          className="mt-1 block min-h-11 w-full rounded-[2px] border border-line bg-paper px-3 text-base text-ink focus:border-ink focus:outline-none" /></label>
      {s.error && <p role="alert" className="text-sm text-[#7A2A0E]">{s.error}</p>}
      <button disabled={pending} className={`${btn.primary} w-full`}>{pending ? "Saving…" : "Save my new password"}</button>
    </form>
  );
}

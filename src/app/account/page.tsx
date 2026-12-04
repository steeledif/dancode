import type { Metadata } from "next";
import Link from "next/link";
import { Kicker, btn } from "@/components/ui";
import { serverAuth } from "@/lib/auth/supabase";
import { ensureMember, signOut } from "@/lib/auth/actions";
import AuthForms from "./AuthForms";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

export default async function AccountPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  const sb = await serverAuth();
  const user = sb ? (await sb.auth.getUser()).data.user : null;

  if (sb && user) {
    await ensureMember();
    const { data: p } = await sb.from("profiles").select("name, tier, age_band").eq("id", user.id).maybeSingle();
    return (
      <main className="mx-auto max-w-[720px] px-4 py-12 sm:px-8" data-testid="account-signed-in">
        <Kicker>Your account</Kicker>
        <h1 className="mt-2 font-serif text-3xl text-ink">Hello, {p?.name ?? "member"}.</h1>
        <dl className="mt-6 grid gap-3 border-t border-line pt-6 text-sm">
          <div className="flex justify-between gap-4"><dt className="text-muted">Email</dt><dd className="text-ink">{user.email}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted">Membership</dt><dd className="capitalize text-ink">{p?.tier ?? "joiner"}</dd></div>
        </dl>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/studio" className={btn.primary}>Open My Studio</Link>
          <form action={signOut}><button className={btn.outline} data-testid="sign-out">Sign out</button></form>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[720px] px-4 py-12 sm:px-8">
      <div className="mb-8 text-center">
        <Kicker>Members</Kicker>
        <h1 className="mt-2 font-serif text-3xl text-ink">Sign in or join</h1>
        <p className="mt-2 text-ink2">Joining is free. You need to be 13 or over. <Link href="/join" className="underline">What joining gives you</Link></p>
        {!sb && <p className="mx-auto mt-4 max-w-md rounded-[2px] border border-line bg-hover px-3 py-2 text-sm text-ink2" data-testid="auth-off">Accounts are being switched on. You can look round, but signing in won&apos;t work just yet.</p>}
        {q.expired && <p role="alert" className="mx-auto mt-4 max-w-md text-sm text-[#7A2A0E]">That link has run out or was already used. Please sign in, or ask for a new link.</p>}
      </div>
      <AuthForms start={q.new ? "new" : "in"} next={q.next ?? "/studio"} />
    </main>
  );
}

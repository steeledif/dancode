"use client";
// "Sign in" in the header, or "Account" once signed in (Supabase keeps its session in an sb-…-auth-token cookie).
import Link from "next/link";
import { useEffect, useState } from "react";

export default function AccountLink({ on }: { on: boolean }) {
  const [signed, setSigned] = useState(false);
  useEffect(() => { setSigned(/(?:^|; )sb-[^=]*-auth-token/.test(document.cookie)); }, []);
  return (
    <Link href="/account" aria-current={on ? "page" : undefined} data-testid="header-account"
      className={`inline-flex min-h-11 items-center whitespace-nowrap px-1 text-sm font-medium ${on ? "text-ink" : "text-muted hover:text-ink"}`}>
      {signed ? "Account" : "Sign in"}
    </Link>
  );
}

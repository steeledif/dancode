import type { ReactNode } from "react";
import { PageTitle } from "./ui";
import { LEGAL } from "@/lib/legal";

/** A detail from src/lib/legal.ts, or a visible marker while it is still blank. */
export function Fill({ k, label }: { k: "operator" | "email" | "address"; label: string }) {
  const v = LEGAL[k];
  return v ? <>{v}</> : <mark className="bg-[#FBEFD5] px-1 text-ink">[{label}: to be added]</mark>;
}

export function LegalPage({ kicker, title, intro, children }: { kicker: string; title: string; intro: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-[760px] px-4 pb-24 pt-12 sm:px-8">
      <PageTitle kicker={kicker} title={title}>{intro}</PageTitle>
      <p className="-mt-4 mb-8 text-[13px] text-muted">Last changed {LEGAL.updated}.</p>
      <div className="legal flex flex-col gap-4 font-serif text-[18px] leading-relaxed text-ink2">{children}</div>
    </main>
  );
}

export const LH = ({ children }: { children: ReactNode }) => <h2 className="mt-6 border-b border-ink pb-2 font-sans text-sm font-semibold uppercase tracking-[0.12em] text-ink">{children}</h2>;
export const LList = ({ items }: { items: ReactNode[] }) => <ul className="list-disc space-y-1.5 pl-5">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>;

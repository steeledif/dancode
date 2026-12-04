"use client";
import Link from "next/link";
import { btn } from "@/components/ui";
export default function PrintButton() {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border border-line bg-sheet p-4 print:hidden">
      <Link href="/" className="text-[13px] text-muted hover:text-ink">← Back to the issue</Link>
      <span className="text-[13px] text-ink2">One page, for reading groups, book clubs and classes.</span>
      <button type="button" className={btn.primary} onClick={() => window.print()}>Print or save as PDF</button>
    </div>
  );
}

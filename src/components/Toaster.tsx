"use client";
import { useStudio } from "@/lib/studio";

/** Quiet confirmation messages, bottom of the screen. */
export default function Toaster() {
  const { toast } = useStudio();
  return (
    <div aria-live="polite" className="print:hidden pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
      {toast && <div className="pointer-events-auto max-w-md rounded-[2px] bg-ink px-4 py-3 text-sm text-paper shadow-lg">{toast}</div>}
    </div>
  );
}

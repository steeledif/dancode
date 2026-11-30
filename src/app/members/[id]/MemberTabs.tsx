"use client";
import { useState } from "react";
import MemberClasses, { useMemberClasses } from "./MemberClasses";
import MemberRoom from "./MemberRoom";

/** A member's page: Classes (for Fellows and Hosts) and Shared notes. */
export default function MemberTabs({ memberId, note, cls }: { memberId: string; note?: string; cls?: string }) {
  const { series } = useMemberClasses(memberId);
  const teaches = series.length > 0;
  const [tab, setTab] = useState<"classes" | "notes">(teaches && !note ? "classes" : "notes");
  return (
    <>
      {teaches && (
        <div className="mb-8 flex gap-6 border-b border-line" role="tablist" aria-label="Their work">
          {([["classes", "Classes"], ["notes", "Shared notes"]] as const).map(([k, l]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
              className={`-mb-px border-b-2 pb-3 font-serif text-[19px] ${tab === k ? "border-green text-green" : "border-transparent text-muted hover:text-ink"}`}>{l}</button>
          ))}
        </div>
      )}
      {tab === "classes" && teaches ? <MemberClasses memberId={memberId} start={cls} /> : <MemberRoom memberId={memberId} start={note} />}
    </>
  );
}

"use client";
import Link from "next/link";
import { useState } from "react";
import MindMap from "@/components/MindMap";
import { ModeSwitch } from "@/components/ModeSwitch";
import NotesBrowser from "@/components/NotesBrowser";
import FellowClassroom from "@/components/FellowClassroom";
import { HeroMotifs } from "@/components/Motifs";
import { Kicker, PillarGlyph, btn } from "@/components/ui";
import { LEDGER, dayMonth, pillarOf, sourceOf } from "@/lib/content";
import { pillarOfNote, useStudio } from "@/lib/studio";

type Tab = "notes" | "map" | "cited" | "ledger" | "classroom";

export default function StudioView({ note }: { note?: string }) {
  const { notes, citations, classmate, checks, setOpen } = useStudio();
  const [tab, setTab] = useState<Tab>("notes");
  const tabs: [Tab, string, number?][] = [["notes", "Notes", notes.length], ["map", "Mind Map"], ["cited", "Passages you’ve cited", citations.length], ["ledger", "Citation Ledger"], ["classroom", "Classroom"]];

  return (
    <main className="mx-auto max-w-[1100px] px-4 pb-24 pt-12 sm:px-8">
      <div className="relative isolate mb-8 flex flex-wrap items-end justify-between gap-6">
        <HeroMotifs a="quill" b="sundial" accentA="history" accentB="frontier" />
        <div className="max-w-[620px]">
          <Kicker className="mb-3.5">Private · only you can see this room</Kicker>
          <h1 className="mb-3.5 font-serif text-[clamp(36px,5vw,56px)] font-normal leading-[1.05] tracking-[-0.015em]">Your Commonplace Studio</h1>
          <p className="pretty font-serif text-[19px] text-ink2">Everything you’ve kept, in the order you kept it. This is a place for you first. Nothing leaves it unless you choose to share it.</p>
        </div>
        <Link href="/" className={btn.primary}>Back to this issue</Link>
      </div>

      <section className="mb-10 flex flex-wrap items-center gap-x-8 gap-y-3 border border-line bg-sheet px-6 py-5">
        <p className="flex-[1_1_300px] font-serif text-lg">
          {classmate ? "You’re a Classmate. You can share notes in The Commons and write letters."
            : "Sharing opens once you’ve built a small body of work: 6 notes across 3 pillars, in 2 formats. Begin with yourself; it makes what you share later mean more."}
        </p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {checks.map((c) => (
            <li key={c.label} className={`flex items-center gap-1.5 text-[13px] ${c.ok ? "text-green" : "text-muted"}`}>
              <span aria-hidden="true" className="h-2 w-2 rounded-full border" style={{ borderColor: "currentColor", background: c.ok ? "currentColor" : "transparent" }} />
              {c.label}<span className="sr-only">{c.ok ? " (done)" : " (not yet)"}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mb-8"><ModeSwitch /></div>

      <div className="mb-8 flex gap-6 overflow-x-auto border-b border-line" role="tablist" aria-label="My Studio">
        {tabs.map(([k, label, n]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`-mb-px whitespace-nowrap border-b-2 pb-3 text-sm font-medium ${tab === k ? "border-green text-green" : "border-transparent text-muted hover:text-ink"}`}>
            {label}{n !== undefined && <span className="ml-1.5 text-xs text-muted">{n}</span>}
          </button>
        ))}
      </div>

      {tab === "notes" && (
        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[13px] text-muted">Click any note to open it in full: read, edit, share or delete it.</p>
            <button type="button" className={btn.primary} onClick={() => setOpen(true)}>New note</button>
          </div>
          <NotesBrowser start={note} />
        </div>
      )}

      {tab === "map" && <MindMap notes={notes} />}

      {tab === "classroom" && <FellowClassroom />}

      {tab === "cited" && (
        <div>
          {citations.length === 0 && <p className="font-serif text-[17px] italic text-muted">Nothing yet. When a passage stays with you, highlight it anywhere on the site and choose Cite.</p>}
          {citations.map((c) => (
            <div key={c.id} className="border-b border-line py-5">
              <blockquote className="border-l-2 border-green pl-4 font-serif text-lg">“{c.passage}”</blockquote>
              {c.note && <p className="mt-2 pl-4 text-sm text-ink2">Your note: {c.note}</p>}
              <p className="mt-2 pl-4 text-xs text-muted">From <Link href={c.href} className="hover:text-ink">“{c.source}”</Link> by {c.author} · {dayMonth(c.date)}</p>
            </div>
          ))}
        </div>
      )}

      {tab === "ledger" && (
        <div>
          <p className="mb-5 max-w-2xl text-[13px] text-muted">Where your words have travelled. Only you can see this list; nobody else ever sees a count. (Sample entries.)</p>
          {LEDGER.map((l, i) => (
            <div key={i} className="border-b border-line py-5">
              <p className="font-serif text-lg">“{l.passage}”</p>
              <p className="mt-1 text-[13px] text-muted">Cited by {l.who} {l.where} · {l.date}</p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

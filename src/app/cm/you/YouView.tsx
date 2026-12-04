"use client";
// Your side of CM: your name, your posts and label record, your readings (how often you read things as labelled),
// and the dose dial: how much of each shelf you want a day. All in this browser until accounts arrive.
import Link from "next/link";
import { useState } from "react";
import { ShelfDot } from "@/components/cm/Label";
import { SHELF, shelfName, useCm } from "@/lib/cm";
import { FRAMES } from "@/lib/reading";

const CHOICES = [null, 0, 1, 3, 5, 10, 20];

export default function YouView() {
  const cm = useCm();
  const [wipe, setWipe] = useState(false);
  const mine = cm.posts;
  const readings = Object.entries(cm.readings).map(([id, r]) => ({ r, p: cm.all.find((x) => x.id === id) })).filter((x) => x.p);
  const matched = readings.filter((x) => x.r.takenAs === x.p!.frame).length;
  if (!cm.ready) return <main className="min-h-[60vh]" />;
  return (
    <main className="mx-auto max-w-[900px] px-4 pb-10 pt-10 sm:px-8">
      <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-[#606060]">You on CM</p>
      <h1 className="text-[clamp(34px,5vw,50px)] leading-tight  font-black tracking-[-0.03em]">Your posts, your readings, your dose</h1>
      <p className="mt-2 text-[13px] text-[#606060]">Kept in this browser only until accounts arrive.</p>

      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#e5e5e5] bg-white p-4"><div className="text-[13px] text-[#606060]">Your posts</div><div className="text-[34px]" data-testid="cm-you-posts">{mine.length}</div></div>
        <div className="rounded-xl border border-[#e5e5e5] bg-white p-4"><div className="text-[13px] text-[#606060]">Your readings</div><div className="text-[34px]" data-testid="cm-you-readings">{readings.length}</div></div>
        <div className="rounded-xl border border-[#e5e5e5] bg-white p-4"><div className="text-[13px] text-[#606060]">Read as labelled</div><div className="text-[34px]" data-testid="cm-you-match">{readings.length ? `${Math.round((matched / readings.length) * 100)}%` : "–"}</div></div>
      </section>
      {readings.length > 0 && matched < readings.length && <p className="mt-3 text-[14px] text-[#3f3f3f]">You took {readings.length - matched} {readings.length - matched === 1 ? "post" : "posts"} differently from the label. Some labels are wrong, and some readings are. <Link href="/reading/practice" className="underline underline-offset-4">Practise reading</Link> on Best in Class.</p>}

      <section className="mt-10">
        <h2 className="text-[26px] font-bold">Your name</h2>
        <label className="mt-2 flex max-w-md flex-col text-[14px]">Shown on your posts (a made-up handle is fine)
          <input defaultValue={cm.name} onBlur={(e) => cm.setName(e.target.value)} className="mt-1 rounded-lg border border-[#d9d9d9] bg-white px-3 py-2 text-[16px]" data-testid="cm-you-name" /></label>
      </section>

      <section id="dose" className="mt-10 scroll-mt-20" data-testid="cm-dose-dial">
        <h2 className="text-[26px] font-bold">Your dose dial</h2>
        <p className="mt-1 text-[15px] text-[#3f3f3f]">How much of each shelf you want a day. Once you’ve taken in that many, the shelf folds away until tomorrow, and says so. Everything still counts as valued; you just choose your dose.</p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {FRAMES.map((f) => {
            const cap = cm.dose[f.id];
            return (
              <li key={f.id} className="flex items-center gap-3 rounded-xl border border-[#e5e5e5] bg-white px-3 py-2">
                <ShelfDot f={f.id} /><span className="flex-1 font-medium" style={{ color: SHELF[f.id].colour }}>{f.name}</span>
                <span className="text-[12.5px] text-[#606060]">{cm.taken[f.id] ?? 0} today</span>
                <select aria-label={`Daily dose of ${f.name}`} value={cap === undefined ? "" : String(cap)} onChange={(e) => cm.setDose(f.id, e.target.value === "" ? null : Number(e.target.value))}
                  className="min-h-10 border border-[#d9d9d9] bg-white px-2 text-[14px]" data-testid={`cm-dial-${f.id}`}>
                  {CHOICES.map((c) => <option key={String(c)} value={c === null ? "" : String(c)}>{c === null ? "No limit" : c === 0 ? "None" : `Up to ${c}`}</option>)}
                </select>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-[26px] font-bold">Your posts</h2>
        {mine.length === 0 ? <p className="mt-2 text-[15px] text-[#3f3f3f]">Nothing yet. <Link href="/cm/post" className="underline underline-offset-4">Post something</Link>.</p> : (
          <ul className="mt-3 flex flex-col gap-2">{mine.map((p) => <li key={p.id} className="flex items-center gap-2 border-b border-[#e5e5e5] pb-2"><ShelfDot f={p.frame} /><Link href={`/cm/p/${p.id}`} className="underline underline-offset-4">{p.title}</Link><span className="text-[13px] text-[#606060]">· {shelfName(p.frame)}{p.relabels?.length ? " · relabelled" : ""}</span></li>)}</ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-[26px] font-bold">Your readings</h2>
        {readings.length === 0 ? <p className="mt-2 text-[15px] text-[#3f3f3f]">You haven’t answered “How did you take it?” on any post yet.</p> : (
          <ul className="mt-3 flex flex-col gap-2">{readings.map(({ r, p }) => (
            <li key={p!.id} className="flex flex-wrap items-center gap-x-2 border-b border-[#e5e5e5] pb-2 text-[14px]"><Link href={`/cm/p/${p!.id}`} className="underline underline-offset-4">{p!.title}</Link>
              <span className="text-[#606060]">· labelled {shelfName(p!.frame)}, you took it as {shelfName(r.takenAs)}{r.takenAs === p!.frame ? " ✓" : ""}</span></li>
          ))}</ul>
        )}
      </section>

      <section className="mt-12 border-t border-[#e5e5e5] pt-6 text-[14px]">
        {wipe ? <span>Remove all your CM posts, readings and settings from this browser? <button type="button" className="ml-2 text-sienna underline underline-offset-4" onClick={() => { try { localStorage.removeItem("cm-v1"); } catch { /* fine */ } location.reload(); }} data-testid="cm-wipe-yes">Yes, remove</button> <button type="button" className="ml-3 underline underline-offset-4" onClick={() => setWipe(false)}>No</button></span>
          : <button type="button" className="text-[#606060] underline underline-offset-4" onClick={() => setWipe(true)} data-testid="cm-wipe">Remove everything CM keeps in this browser</button>}
      </section>
    </main>
  );
}

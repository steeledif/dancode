"use client";
// Posting on CM (plan §4 and §5): anything legal, at any level. The label is required, the pledge is required, an
// advert says who paid. Two nudges, never blocks: the counterfeit check (words that read like another frame) and the
// "Which sense do you mean?" prompt from Best in Class.
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import SensePrompt from "@/components/SensePrompt";
import { ShelfDot } from "@/components/cm/Label";
import Thumb from "@/components/cm/Thumb";
import { AUDIENCES, SHELF, TOPICS, counterfeitCheck, shelfName, topicOf, useCm, youtubeId, type Audience, type TopicId } from "@/lib/cm";
import { FRAMES, frameOf, type FrameId } from "@/lib/reading";

const field = "mt-1 w-full rounded-lg border border-[#d9d9d9] bg-white px-3 py-2 text-[16px] focus:border-ink";

export default function PostForm() {
  const cm = useCm();
  const router = useRouter();
  const start = useSearchParams().get("frame") as FrameId | null;
  const [frame, setFrame] = useState<FrameId | null>(FRAMES.some((f) => f.id === start) ? start : null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [link, setLink] = useState("");
  const [audience, setAudience] = useState<Audience>("all");
  const [paidBy, setPaidBy] = useState("");
  const [pledge, setPledge] = useState(false);
  const [topic, setTopic] = useState<TopicId>("life");
  const [emoji, setEmoji] = useState<string | null>(null);
  const [thumb, setThumb] = useState("");
  const [tried, setTried] = useState(false);
  const linkBad = !!link.trim() && !/^https:\/\/[^\s]+\.[^\s]+$/.test(link.trim());
  const problems = [
    !frame && "Choose what you made it as.",
    !title.trim() && "Give it a title.",
    linkBad && "Links must start with https:// and be a full address.",
    frame === "advert" && !paidBy.trim() && "Say who paid for the advert.",
    !pledge && "Tick the pledge.",
  ].filter(Boolean) as string[];
  const nudges = frame ? counterfeitCheck(frame, `${title} ${body}`) : [];
  const send = () => {
    setTried(true);
    if (problems.length || !frame) return;
    const id = cm.addPost({ frame, audience, title: title.trim().slice(0, 140), body: body.trim().slice(0, 5000), link: link.trim() || undefined, paidBy: paidBy.trim() || undefined,
      topic, emoji: emoji ?? topicOf(topic).emoji, thumb: thumb.trim() || undefined, video: youtubeId(link.trim()) });
    router.push(`/cm/p/${id}`);
  };
  return (
    <main className="mx-auto max-w-[820px] px-4 pb-16 pt-10 sm:px-8">
      <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-[#606060]">Post on CM</p>
      <h1 className="text-[clamp(34px,5vw,48px)] leading-tight  font-black tracking-[-0.03em]">Post anything. Label it honestly.</h1>
      <p className="mt-3 text-[18px] text-[#3f3f3f]">Jokes, stories, rants, adverts, recipes, findings: all welcome. Say what you made, and it goes on the right shelf with its label pinned on.</p>
      <p className="mt-3 border-l-4 border-[#d9d9d9] pl-3 text-[13px] text-[#606060]">Preview: what you post is kept in this browser only until accounts arrive. Nobody else can see it yet.</p>

      <fieldset className="mt-8" data-testid="cm-frame-pick">
        <legend className="mb-1 text-[22px]">1. What did you make?</legend>
        <p className="mb-3 text-[14px] text-[#3f3f3f]">Pick the frame it was made as: where you mean it to land.</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {FRAMES.map((f) => (
            <button key={f.id} type="button" aria-pressed={frame === f.id} onClick={() => setFrame(f.id)} data-testid={`cm-pick-${f.id}`}
              className={`flex min-h-11 flex-col items-start border px-3.5 py-2.5 text-left ${frame === f.id ? "border-2" : "border-[#d9d9d9] bg-white hover:bg-[#f2f2f2]"}`}
              style={frame === f.id ? { borderColor: SHELF[f.id].colour, background: SHELF[f.id].tint } : undefined}>
              <span className="flex items-center gap-2 font-medium" style={{ color: SHELF[f.id].colour }}><ShelfDot f={f.id} /> {f.name}</span>
              <span className="text-[13px] text-[#3f3f3f]">{f.what} Lands in: {f.lands.toLowerCase()}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-8 flex flex-col gap-4">
        <h2 className="text-[22px] font-bold">2. What is it?</h2>
        <label className="text-[14px] font-medium">Title
          <input value={title} onChange={(e) => setTitle(e.target.value.slice(0, 140))} className={field} data-testid="cm-title" /></label>
        <label className="text-[14px] font-medium">Words <span className="font-normal text-[#606060]">(optional, up to 5,000 characters)</span>
          <textarea value={body} onChange={(e) => setBody(e.target.value.slice(0, 5000))} rows={7} className={field} data-testid="cm-body" /></label>
        <SensePrompt text={body} onAdd={(w) => setBody((b) => b + w)} />
        <label className="text-[14px] font-medium">Link <span className="font-normal text-[#606060]">(optional; https only; a YouTube link plays inside the post)</span>
          <input value={link} onChange={(e) => setLink(e.target.value)} inputMode="url" placeholder="https://" className={field} data-testid="cm-link-input" /></label>
        <fieldset>
          <legend className="text-[14px] font-medium">What’s it about?</legend>
          <div className="mt-2 flex flex-wrap gap-2">{TOPICS.map((t) => <button key={t.id} type="button" aria-pressed={topic === t.id} onClick={() => { setTopic(t.id); setEmoji(null); }} data-testid={`cm-topic-${t.id}`}
            className={`h-9 rounded-lg px-3 text-[14px] ${topic === t.id ? "bg-[#0f0f0f] text-white" : "bg-[#f2f2f2] hover:bg-[#e5e5e5]"}`}>{t.emoji} {t.name}</button>)}</div>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_260px] sm:items-start">
          <div className="flex flex-col gap-3">
            <label className="text-[14px] font-medium">Words on the thumbnail <span className="font-normal text-[#606060]">(optional, a few words)</span>
              <input value={thumb} onChange={(e) => setThumb(e.target.value.slice(0, 28))} className={field} data-testid="cm-thumb-input" /></label>
            <div className="text-[14px] font-medium">Picture
              <div className="mt-1 flex flex-wrap gap-1">{Array.from(new Set([topicOf(topic).emoji, "😂", "🔥", "❤️", "🎉", "🤔", "😱", "🌍", "💡", "🎨", "🏆", "🍕", "🐶", "🚀"])).map((e) => (
                <button key={e} type="button" aria-label={`Use ${e}`} aria-pressed={(emoji ?? topicOf(topic).emoji) === e} onClick={() => setEmoji(e)}
                  className={`flex h-10 w-10 items-center justify-center rounded-lg text-[20px] ${(emoji ?? topicOf(topic).emoji) === e ? "bg-[#0f0f0f]" : "bg-[#f2f2f2] hover:bg-[#e5e5e5]"}`}>{e}</button>))}</div>
            </div>
            {youtubeId(link) && <p className="text-[13px] text-[#606060]">Your YouTube video will play inside the post, with its own picture as the thumbnail.</p>}
          </div>
          <div><div className="mb-1 text-[12px] text-[#606060]">Preview</div>
            <Thumb p={{ id: "preview", by: "", at: "", audience, frame: frame ?? "play", title: title || "Your title", body, topic, emoji: emoji ?? topicOf(topic).emoji, thumb: thumb || undefined, video: youtubeId(link) }} /></div>
        </div>
        {cm.ready && !cm.name && <label className="text-[14px] font-medium">Your name on CM <span className="font-normal text-[#606060]">(optional; a made-up handle is fine)</span>
          <input onBlur={(e) => cm.setName(e.target.value)} className={field} data-testid="cm-name" /></label>}
      </div>

      <div className="mt-8 flex flex-col gap-4">
        <h2 className="text-[22px] font-bold">3. Who is it for, and who paid?</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Who it’s for">
          {AUDIENCES.map((a) => <button key={a.id} type="button" disabled={a.id === "18+"} aria-pressed={audience === a.id} onClick={() => setAudience(a.id)} title={a.line} data-testid={`cm-aud-${a.id}`}
            className={`min-h-10 rounded-full border px-4 text-[13px] disabled:opacity-40 ${audience === a.id ? "border-[#0f0f0f] bg-[#0f0f0f] text-white" : "border-[#d9d9d9] bg-white hover:bg-[#f2f2f2]"}`}>{a.name}</button>)}
        </div>
        <p className="-mt-2 text-[12.5px] text-[#606060]">18+ is not offered at launch (it needs proper age checks first).</p>
        <label className="text-[14px] font-medium">{frame === "advert" ? "Paid for by (required)" : "Did anyone pay you or give you something for this? Say who (optional)"}
          <input value={paidBy} onChange={(e) => setPaidBy(e.target.value.slice(0, 80))} className={field} data-testid="cm-paid-input" /></label>
      </div>

      {nudges.length > 0 && (
        <div className="mt-6 border-l-4 border-sienna bg-white px-4 py-3 text-[14px]" data-testid="cm-nudge" role="status">
          {nudges.map((n) => <p key={n.frame}>This reads a little like <strong className="font-medium">{shelfName(n.frame)}</strong>: “{n.word}” suggests {n.why}. Is it really {shelfName(frame!)}?{n.frame === "advert" ? " If someone pays you or you’re selling, label it Advert." : ""}</p>)}
          <p className="mt-1 text-[12.5px] text-[#606060]">Only a nudge. If the label is right, keep it. A label that lies is the one thing that costs you standing on CM.</p>
        </div>
      )}

      <div className="mt-8 rounded-xl border border-[#e5e5e5] bg-white p-5">
        <h2 className="text-[22px] font-bold">4. Own it</h2>
        <label className="mt-3 flex items-start gap-3 text-[15px]">
          <input type="checkbox" checked={pledge} onChange={(e) => setPledge(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[#0f0f0f]" data-testid="cm-pledge" />
          <span>I made this as <strong className="font-medium">{frame ? frameOf(frame).name : "…"}</strong>, and I take responsibility for how it travels.</span>
        </label>
        {frame && <p className="mt-2 text-[13px] text-[#3f3f3f]">Readers will be told to take it as {frameOf(frame).takeAs.toLowerCase().replace(/\.$/, "")}, and never to {frameOf(frame).never.charAt(0).toLowerCase() + frameOf(frame).never.slice(1).replace(/\.$/, "")}.</p>}
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <button type="button" onClick={send} className="min-h-11 rounded-full bg-[#0f0f0f] px-6 text-sm font-medium text-white" data-testid="cm-send">Post it</button>
          <Link href="/cm/how#rules" className="text-[13px] text-[#606060] underline underline-offset-4">The rules</Link>
        </div>
        {tried && problems.length > 0 && <ul className="mt-3 list-disc pl-5 text-[14px] text-sienna" data-testid="cm-problems">{problems.map((x) => <li key={x}>{x}</li>)}</ul>}
      </div>
    </main>
  );
}

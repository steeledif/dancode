"use client";
import Link from "next/link";
import ReadAloud from "./ReadAloud";
import { useEffect, useState } from "react";
import { pillarOf, conceptsOf } from "@/lib/content";
import type { Item } from "@/lib/items";
import { useBench } from "@/lib/bench";
import Player, { clock, type Mode } from "./Player";
import DockedStudio from "./DockedStudio";
import { MediaSpot, useMedia } from "./Embed";
import FrameLabel from "./FrameLabel";
import { EvidenceMark, PillarGlyph, PillarLabel, btn } from "./ui";

function PrevNext({ nav, bottom = false }: { nav: Item["nav"]; bottom?: boolean }) {
  return (
    <nav aria-label={bottom ? "Previous and next, again" : "Previous and next"}
      className={`flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] ${bottom ? "mt-10 border-t border-line pt-5" : "mb-7"}`}>
      {!bottom && <Link href={nav.back.href} className="text-muted hover:text-ink">← {nav.back.label}</Link>}
      <span className="kicker !tracking-[0.1em]">{nav.label}</span>
      <span className="ml-auto flex gap-2">
        {nav.prev ? <Link href={nav.prev.href} className="min-h-10 rounded-[2px] border border-line px-3 py-2 hover:border-ink" title={nav.prev.title}>‹ Previous</Link>
          : <span className="min-h-10 rounded-[2px] border border-line px-3 py-2 text-muted/60" aria-disabled="true">‹ Previous</span>}
        {nav.next ? <Link href={nav.next.href} className="min-h-10 rounded-[2px] border border-line px-3 py-2 hover:border-ink" title={nav.next.title}>Next ›</Link>
          : <span className="min-h-10 rounded-[2px] border border-line px-3 py-2 text-muted/60" aria-disabled="true">Next ›</span>}
      </span>
    </nav>
  );
}

export default function ItemView({ item }: { item: Item }) {
  const p = pillarOf(item.pillar);
  const bench = useBench();
  const [mode, setMode] = useState<Mode>("intro");
  const [t, setT] = useState(item.video?.doorway[0] ?? 0);
  const [playing, setPlaying] = useState(false);
  const [mark, setMark] = useState(0);
  const [focus, setFocus] = useState(0);
  const cite = { "data-cite": "", "data-cite-source": item.title, "data-cite-author": item.byline.split(" · ")[0], "data-cite-href": `/${item.kind}/${item.id}` };

  useEffect(() => {
    if (!playing || !item.video) return;
    const speed = Number(new URLSearchParams(window.location.search).get("speed")) || 1;
    const end = mode === "intro" ? item.video.doorway[1] : item.video.mins * 60;
    const iv = window.setInterval(() => setT((x) => {
      const n = x + 0.25 * speed;
      if (n >= end) { setPlaying(false); return end; }
      return n;
    }), 250);
    return () => window.clearInterval(iv);
  }, [playing, mode, item.video]);

  const jump = (at: number) => { setMode("full"); setT(at); setPlaying(false); };
  // "Go to 12:30 in the lecture" from a note: ?t= in seconds opens the full video at that moment.
  useEffect(() => {
    const at = Number(new URLSearchParams(window.location.search).get("t"));
    if (item.video && at > 0) { setMode("full"); setT(Math.min(at, item.video.mins * 60)); }
  }, [item.video]);

  return (
    <main className="mx-auto max-w-[1320px] px-4 pb-24 pt-7 sm:px-8">
      <PrevNext nav={item.nav} />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-12">
        <article className="flex min-w-0 flex-col gap-6">
          <header>
            <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1">
              <PillarLabel id={item.pillar} tag={bench.tagShown(item.pillar, item.tag)} long />
              <span className="text-xs text-muted">· {item.context}</span>
            </div>
            <h1 className="pretty mb-2 font-serif text-[clamp(30px,4vw,44px)] font-normal leading-[1.08] tracking-[-0.01em]">{item.title}</h1>
            <div className="text-sm text-muted">
              {item.author ? (
                <><Link href={item.author.href} className="font-medium text-ink2 underline underline-offset-4 hover:text-ink">{item.author.name}</Link>{item.byline.slice(item.byline.indexOf(" · "))}</>
              ) : item.byline}
            </div>
            {item.author && <Link href={item.author.href} className="mt-1 inline-block text-[13px] text-green hover:text-ink">See {item.author.name.split(" ")[0]}’s page: their classes, what’s coming up and their shared notes →</Link>}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span className="rounded-[2px] border border-line px-2 py-0.5 text-xs text-ink2">{item.kindLabel}</span>
              <EvidenceMark ev={item.ev} explain />
              <FrameLabel id={item.id} link />
            </div>
            {item.credit && <p className="mt-3 text-[13px] text-ink2">From {item.creditHref
              ? <a href={item.creditHref} target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-4">{item.credit.channel}</a>
              : <strong className="font-medium">{item.credit.channel}</strong>} on {item.credit.platform}. Credit and thanks to its creator.</p>}
          </header>

          {item.video && (
            <Player title={item.title} mins={item.video.mins} doorway={item.video.doorway} mode={mode} setMode={setMode}
              t={t} setT={setT} playing={playing} setPlaying={setPlaying} credit={item.credit} prompt={item.prompt}
              onWrite={() => setFocus((f) => f + 1)} onMark={() => setMark((m) => m + 1)} fullLabel={item.kind === "class" && !item.credit ? "Full Class" : "Full Lecture"}
              track={{ item: item.id, pillar: item.pillar, kind: item.kind }} />
          )}

          {item.mechanism && !item.frontier && (
            <div className="border-l-[3px] bg-wash px-5 py-4" style={{ borderColor: p.colour }}>
              <div className="kicker mb-1.5 !text-green">The mechanism, in brief</div>
              <p className="pretty font-serif text-[17px] leading-relaxed" {...cite}>{item.mechanism}</p>
            </div>
          )}

          {item.frontier && (
            <ol className="flex flex-col" {...cite}>
              {([
                ["What was discovered", item.frontier.what],
                ["How the mechanism works", item.frontier.how],
                ["Why it matters", item.frontier.why],
                ["How sure we are", item.frontier.status],
                ["Source and who checked it", `${item.frontier.src} ${item.frontier.prov}`],
              ] as const).map(([h, txt], i) => (
                <li key={h} className="grid grid-cols-[40px_minmax(0,1fr)] gap-3 border-t border-line py-4">
                  <span className="font-mono text-xs text-muted">0{i + 1}</span>
                  <div><div className="mb-1 font-medium">{h}</div><p className="pretty font-serif text-[17px] leading-relaxed">{txt}</p>
                    {i === 3 && <div className="mt-2"><EvidenceMark ev={item.ev} /></div>}</div>
                </li>
              ))}
              {item.pairing && (
                <li className="grid grid-cols-[40px_minmax(0,1fr)] gap-3 border-t border-line py-4">
                  <span className="font-mono text-xs text-muted">06</span>
                  <div><div className="mb-1 font-medium">Bridge to an older idea</div>
                    <p className="pretty font-serif text-[17px] leading-relaxed">{item.pairing.note}</p></div>
                </li>
              )}
              <li className="text-xs text-muted">{item.frontier.filed}. Nothing enters the Frontier until six weeks after it was published.</li>
            </ol>
          )}

          {item.body.length > 0 && (
            <section>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div className="kicker">{item.reading ? `The reading · ${item.reading}` : "About this"}</div>
                <ReadAloud text={[item.title, ...item.body].join(". ")} />
              </div>
              <div className="flex flex-col gap-4 font-serif text-[18px] leading-[1.7]" {...cite}>
                {item.body.map((para, i) => <p key={i} className="pretty">{para}</p>)}
              </div>
            </section>
          )}

          {item.transcript.length > 0 && (
            <section>
              <div className="kicker mb-1">{item.transcriptKind === "full" ? "Transcript" : "Key passages"}</div>
              {item.transcriptKind === "key" && <p className="mb-3 text-xs text-muted">Short quotes and our own summary. The full transcript belongs to the creator.</p>}
              <div className="flex flex-col" {...cite}>
                {item.transcript.map((x) => (
                  <div key={x.at} className="grid grid-cols-[64px_minmax(0,1fr)] gap-3 border-t border-line py-3">
                    <button type="button" onClick={() => jump(x.at)} className="self-start text-left font-mono text-xs text-green hover:underline" aria-label={`Go to ${clock(x.at)}`}>{clock(x.at)}</button>
                    <p className="pretty font-serif text-[16px] leading-relaxed">{x.text}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {item.pairing && !item.frontier && (
            <PairingCard pairing={item.pairing} />
          )}

          {conceptsOf(item.id).length > 0 && (
            <p className="flex flex-wrap items-center gap-2 text-sm text-ink2">
              <span className="kicker">Concept threads</span>
              {conceptsOf(item.id).map((c) => <Link key={c.id} href={`/concepts/${c.id}`} className="rounded-full border border-chip px-3 py-1.5 text-[13px] hover:border-ink">{c.name} →</Link>)}
            </p>
          )}

          {item.prompt && (
            <section className="border-y border-ink py-5">
              <div className="kicker mb-2.5 !text-sienna">Effort prompt</div>
              <p className="pretty font-serif text-[22px] italic leading-snug">{item.prompt}</p>
              <p className="mt-3 text-[13px] text-muted">There is no score and no right answer. Write for yourself first; your note stays private.</p>
              <button type="button" className={`${btn.primary} mt-4`} onClick={() => setFocus((f) => f + 1)}>Respond in My Studio</button>
            </section>
          )}

          <p className="text-xs text-muted"><span className="font-medium text-ink2">Provenance.</span> {item.provenance}</p>
          <PrevNext nav={item.nav} bottom />
        </article>

        <DockedStudio itemId={item.id} title={item.title} pillar={item.pillar} t={t} mark={mark} focus={focus} />
      </div>
    </main>
  );
}

/** The Root or Counterpoint, with its own player (or a taste of the reading) right inside the card. */
function PairingCard({ pairing }: { pairing: NonNullable<Item["pairing"]> }) {
  const m = useMedia(pairing.id);
  return (
    <div className="flex flex-col gap-3 border border-ink p-5">
      <div className="kicker !text-sienna">{pairing.kind} · {pillarOf(pairing.pillar).name}</div>
      <Link href={`/work/${pairing.id}`} className="flex items-center gap-2 font-serif text-xl hover:underline hover:underline-offset-4"><PillarGlyph id={pairing.pillar} />{pairing.title}</Link>
      <div className="-mt-2 text-[13px] text-muted">{pairing.by}</div>
      <p className="pretty font-serif text-[15px] text-ink2">{pairing.note}</p>
      {m && <MediaSpot id={pairing.id} />}
      <Link href={`/work/${pairing.id}`} className="text-[13px] text-green hover:text-ink">Follow the pairing →</Link>
    </div>
  );
}

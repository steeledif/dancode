"use client";
// The thumbnail maker (owner, 2 Dec 2026): Spine style from Claude Design, for people (1–4, or 4 and “+n”)
// or a topic picture. One canvas draws the preview and the download, so they always match.
import { useEffect, useRef, useState } from "react";
import { Kicker, btn, chipClass } from "@/components/ui";
import { PILLARS, type PillarId } from "@/lib/content";
import { H, MAX_SHOWN, W, draw, newPerson, shrink, styleOf, stylesFor, type Person, type Shot, type StyleId, type Thumb } from "@/lib/thumbs";

const input = "min-h-10 border border-line bg-card px-3 text-sm";
const label = "flex flex-col gap-1 text-xs font-medium text-ink2";

function useImages(t: Thumb) {
  const [imgs, setImgs] = useState<Record<string, HTMLImageElement | undefined>>({});
  const srcs: Record<string, string | undefined> = { topic: t.topic.photo };
  t.people.forEach((p, i) => { srcs[`p${i}`] = p.photo; });
  const key = JSON.stringify(srcs);
  useEffect(() => {
    let live = true;
    const out: Record<string, HTMLImageElement | undefined> = {};
    const jobs = Object.entries(srcs).map(([k, src]) => new Promise<void>((ok) => {
      if (!src) return ok();
      const img = new Image(); img.onload = () => { out[k] = img; ok(); }; img.onerror = () => ok(); img.src = src;
    }));
    Promise.all(jobs).then(() => { if (live) setImgs(out); });
    return () => { live = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return imgs;
}

/** Zoom and move sliders for a photo. */
function Framing({ s, set }: { s: Shot; set: (p: Partial<Shot>) => void }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {([["zoom", "Zoom", 1, 3, 0.05], ["x", "Left / right", -1, 1, 0.05], ["y", "Up / down", -1, 1, 0.05]] as const).map(([k, l, min, max, step]) => (
        <label key={k} className="flex flex-col gap-1 text-[11px] text-muted">{l}
          <input type="range" min={min} max={max} step={step} value={s[k]} onChange={(e) => set({ [k]: Number(e.target.value) })} className="accent-[#1B4332]" />
        </label>
      ))}
    </div>
  );
}

function PhotoInput({ onPick, id }: { onPick: (dataUrl: string) => void; id: string }) {
  const [err, setErr] = useState("");
  return (
    <span className="flex flex-col gap-1">
      <input id={id} type="file" accept="image/*" className="text-xs file:mr-3 file:min-h-9 file:border file:border-line file:bg-card file:px-3 file:text-xs"
        onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { onPick(await shrink(f)); setErr(""); } catch { setErr("That file couldn’t be read as a picture."); } e.target.value = ""; }} />
      {err && <span className="text-xs text-sienna">{err}</span>}
    </span>
  );
}

export default function ThumbnailMaker({ value: t, onChange, fileName = "thumbnail", editorial = false }: {
  value: Thumb; onChange: (t: Thumb) => void; fileName?: string;
  /** The Curator’s Bench: the diagonal styles too. Fellows and Hosts get the straight-edged ones. */ editorial?: boolean;
}) {
  const allowed = stylesFor(editorial).filter((s) => (t.kind === "topic" ? s.topic : s.people));
  const st = styleOf(t.style);
  const big = useRef<HTMLCanvasElement>(null);
  const small = useRef<HTMLCanvasElement>(null);
  const imgs = useImages(t);
  const [fontsReady, setFontsReady] = useState(0);
  const [rights, setRights] = useState(false);
  const set = (p: Partial<Thumb>) => onChange({ ...t, ...p });
  const setPerson = (i: number, p: Partial<Person>) => set({ people: t.people.map((x, j) => (j === i ? { ...x, ...p } : x)) });

  useEffect(() => {
    Promise.all(["500 64px Newsreader", "400 30px Newsreader", "600 24px Inter"].map((f) => document.fonts.load(f))).then(() => setFontsReady((n) => n + 1)).catch(() => {});
  }, []);
  useEffect(() => {
    for (const c of [big.current, small.current]) {
      const ctx = c?.getContext("2d"); if (!ctx || !c) continue;
      ctx.setTransform(c.width / W, 0, 0, c.height / H, 0, 0);
      draw(ctx, t, imgs);
    }
  }, [t, imgs, fontsReady]);

  const photos = t.kind === "topic" ? !!t.topic.photo : t.people.some((p) => p.look === "photo" && p.photo);
  const download = () => {
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    draw(c.getContext("2d")!, t, imgs);
    c.toBlob((b) => { if (!b) return; const u = URL.createObjectURL(b); const a = document.createElement("a"); a.href = u; a.download = `${fileName.replace(/[^\w -]+/g, "").trim() || "thumbnail"}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); }, "image/png");
  };
  const extra = t.people.length > MAX_SHOWN ? t.people.length - MAX_SHOWN : 0;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
        <canvas ref={big} width={W} height={H} className="h-auto w-full border border-line" role="img" aria-label={`Thumbnail preview: ${t.title || "untitled"}`} />
        <div className="flex flex-wrap items-end gap-5">
          <div>
            <div className="mb-1 text-[11px] text-muted">As it looks in a list</div>
            <canvas ref={small} width={640} height={360} className="h-auto w-[240px] border border-line" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-2">
            {photos && (
              <label className="flex max-w-xs items-start gap-2 text-[13px] text-ink2">
                <input type="checkbox" checked={rights} onChange={(e) => setRights(e.target.checked)} className="mt-1 h-4 w-4 accent-[#1B4332]" />
                I have the right to use these photos.
              </label>
            )}
            <button type="button" className={btn.primary} disabled={photos && !rights} onClick={download}>Download (PNG, 1280 × 720)</button>
          </div>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>Style<select className={input} value={allowed.some((s) => s.id === t.style) ? t.style : allowed[0]?.id} onChange={(e) => set({ style: e.target.value as StyleId })}>
            {allowed.filter((s) => !s.editorial).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            {allowed.some((s) => s.editorial) && <optgroup label="Editorial only (diagonal)">{allowed.filter((s) => s.editorial).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</optgroup>}
          </select>
            <span className="font-normal text-muted">{st.note ?? (st.editorial ? "Editorial only: Fellows don’t see this style." : `From Claude Design (${st.design}).`)}</span></label>
          <label className={label}>Pillar<select className={input} value={t.pillar} onChange={(e) => set({ pillar: e.target.value as PillarId })}>{PILLARS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        </div>
        <label className={label}>Title<textarea className={`${input} min-h-20 py-2 font-serif text-base`} value={t.title} maxLength={90} onChange={(e) => set({ title: e.target.value })} placeholder="Can we trust our memories?" />
          <span className="font-normal text-muted">Short and plain reads best. Three lines at most.</span></label>

        <div className="flex flex-wrap gap-4">
          <div className="flex flex-col gap-1"><span className="text-xs font-medium text-ink2">Show</span>
            <div className="flex gap-2">{([["people", "The speakers"], ["topic", "A topic picture"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={t.kind === k} className={chipClass(t.kind === k)} onClick={() => { const ok = stylesFor(editorial).filter((s) => (k === "topic" ? s.topic : s.people)); set({ kind: k, style: ok.some((s) => s.id === t.style) ? t.style : ok[0].id }); }}>{l}</button>)}</div></div>
          {t.kind === "people" && <div className="flex flex-col gap-1"><span className="text-xs font-medium text-ink2">Frames</span>
            <div className="flex gap-2">{([["arch", "Arch"], ["rounded", "Rounded"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={t.shape === k} className={chipClass(t.shape === k)} onClick={() => set({ shape: k })}>{l}</button>)}</div></div>}
        </div>

        {t.kind === "topic" ? (
          <div className="flex flex-col gap-3 border border-line bg-sheet p-4">
            <Kicker>The topic picture</Kicker>
            <PhotoInput id="topic-photo" onPick={(d) => set({ topic: { ...t.topic, photo: d, zoom: 1, x: 0, y: 0 } })} />
            {t.topic.photo && <><Framing s={t.topic} set={(p) => set({ topic: { ...t.topic, ...p } })} />
              <button type="button" className={`${btn.quiet} self-start text-xs`} onClick={() => set({ topic: { zoom: 1, x: 0, y: 0 } })}>Remove the picture</button></>}
            {(t.style === "arcade" || t.style === "slanted") && (
              <label className={label}>Speaker names shown with the picture (one per line)
                <textarea className={`${input} min-h-16 py-2`} value={t.people.map((x) => x.name).join("\n")}
                  onChange={(e) => set({ people: e.target.value.split("\n").map((n, i) => ({ ...(t.people[i] ?? newPerson()), name: n })) })} /></label>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <Kicker>Speakers ({t.people.length})</Kicker>
              <span className="text-xs text-muted">{extra ? `Shows 4 and “+${extra}”` : t.people.length === MAX_SHOWN ? "A fifth shows as “+1”" : ""}</span>
            </div>
            {t.people.map((s, i) => (
              <div key={i} className={`flex flex-col gap-2.5 border border-line bg-sheet p-4 ${i >= MAX_SHOWN ? "opacity-80" : ""}`}>
                <div className="flex gap-2">
                  <input className={`${input} min-w-0 flex-1`} value={s.name} onChange={(e) => setPerson(i, { name: e.target.value })} placeholder={`Speaker ${i + 1}’s name`} aria-label={`Speaker ${i + 1}’s name`} />
                  <button type="button" className="min-h-10 border border-line px-3 text-xs text-sienna" onClick={() => set({ people: t.people.filter((_, j) => j !== i) })} disabled={t.people.length === 1}>Remove</button>
                </div>
                {i < MAX_SHOWN ? (
                  <>
                    <div className="flex flex-wrap gap-2" role="group" aria-label={`Speaker ${i + 1}’s frame`}>
                      {([["photo", "Photo"], ["initials", "Initials"], ["figure", "Plain figure"]] as const).map(([k, l]) => (
                        <button key={k} type="button" aria-pressed={s.look === k} className={chipClass(s.look === k)} onClick={() => setPerson(i, { look: k })}>{l}</button>
                      ))}
                    </div>
                    {s.look === "photo" && <>
                      <PhotoInput id={`photo-${i}`} onPick={(d) => setPerson(i, { photo: d, zoom: 1, x: 0, y: 0 })} />
                      {s.photo ? <Framing s={s} set={(p) => setPerson(i, p)} /> : <span className="text-xs text-muted">Until a photo is added, the frame shows their initials.</span>}
                    </>}
                  </>
                ) : <span className="text-xs text-muted">Counted in the “+” frame.</span>}
              </div>
            ))}
            <button type="button" className={`${btn.outline} self-start`} disabled={t.people.length >= 12} onClick={() => set({ people: [...t.people, newPerson()] })}>Add a speaker</button>
          </div>
        )}
      </div>
    </div>
  );
}

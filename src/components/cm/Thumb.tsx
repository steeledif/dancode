"use client";
// Thumbnails and avatars for CM. A thumbnail is drawn from the post itself (no image uploads until accounts and
// moderation): the topic's colours, a big emoji and the post's own thumbnail words. A YouTube post shows its video's
// own picture. Our twist: the frame badge always sits on the thumbnail, where other sites put the video length.
import { SHELF, shelfName, topicOf, type Post } from "@/lib/cm";

const HUES = ["#E11D48", "#EA580C", "#CA8A04", "#16A34A", "#0891B2", "#2563EB", "#7C3AED", "#C026D3"];
export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center rounded-full font-medium text-white" style={{ width: size, height: size, background: HUES[h % HUES.length], fontSize: size * 0.45 }}>{(name.replace(/[^a-z0-9]/gi, "")[0] ?? "?").toUpperCase()}</span>;
}

export function FrameBadge({ p, big = false }: { p: Post; big?: boolean }) {
  return <span className={`inline-flex items-center rounded-[4px] font-bold uppercase tracking-[0.06em] text-white shadow-sm ${big ? "px-2 py-1 text-[12px]" : "px-1.5 py-0.5 text-[10.5px]"}`} style={{ background: SHELF[p.frame].colour }} data-testid="cm-thumb-frame">{shelfName(p.frame)}</span>;
}

export const readTime = (p: Post) => p.video ? "Video" : `${Math.max(1, Math.round((p.title + " " + p.body).split(/\s+/).length / 200))} min read`;

export default function Thumb({ p, rounded = "rounded-xl", big = false }: { p: Post; rounded?: string; big?: boolean }) {
  const t = topicOf(p.topic);
  const words = p.thumb || p.title.split(" ").slice(0, 4).join(" ");
  return (
    <div className={`relative aspect-video w-full overflow-hidden ${rounded}`} style={{ containerType: "inline-size", background: `linear-gradient(135deg, ${t.hue[0]}, ${t.hue[1]})` }}>
      {p.video ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`https://i.ytimg.com/vi/${p.video}/hqdefault.jpg`} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
      ) : (<>
        <span aria-hidden="true" className="absolute -right-[4%] bottom-[-8%] select-none leading-none" style={{ fontSize: "52cqw", filter: "drop-shadow(0 6px 12px rgba(0,0,0,.25))" }}>{p.emoji}</span>
        <span aria-hidden="true" className="absolute left-[6%] top-1/2 max-w-[60%] -translate-y-1/2 font-black uppercase leading-[0.95] tracking-[-0.02em] text-white" style={{ fontSize: "clamp(14px, 9cqw, 64px)", textShadow: "0 3px 0 rgba(0,0,0,.25), 0 6px 18px rgba(0,0,0,.25)" }}>{words}</span>
      </>)}
      <span className="absolute left-2 top-2"><FrameBadge p={p} big={big} /></span>
      <span className="absolute bottom-2 right-2 rounded-[4px] bg-black/80 px-1.5 py-0.5 text-[11.5px] font-medium text-white">{p.video ? "▶ Video" : readTime(p)}</span>
    </div>
  );
}

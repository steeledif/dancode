// Class thumbnails (owner, 2 Dec 2026). Each style is a separate "set" of templates; the first is
// Spine, from Claude Design (06-spine and 18-topic-spine): a 104 px pillar-coloured strip on the left with
// the pillar glyph at the top and its name running up from the bottom, the title top left in Newsreader 64/70,
// and below it either arched portrait frames with names, or one topic picture. 1280 × 720.
// One drawing routine makes both the on-screen preview and the downloaded PNG, so they always match.
import { pillarOf, type PillarId } from "./content";

export type Shot = { photo?: string; zoom: number; x: number; y: number };
export type Person = Shot & { name: string; look: "photo" | "initials" | "figure" };
export type Thumb = {
  style: "spine";
  kind: "people" | "topic";
  pillar: PillarId;
  title: string;
  shape: "arch" | "rounded";
  people: Person[];
  topic: Shot;
};

export const W = 1280, H = 720;
export const STYLES = [{ id: "spine", name: "Spine", note: "From Claude Design. More styles can be added later." }] as const;
export const MAX_SHOWN = 4; // five or more people: four frames and a “+n” frame

export const newPerson = (name = ""): Person => ({ name, look: "initials", zoom: 1, x: 0, y: 0 });
export const blankThumb = (p: Partial<Thumb> = {}): Thumb => ({
  style: "spine", kind: "people", pillar: "body", title: "", shape: "arch",
  people: [newPerson()], topic: { zoom: 1, x: 0, y: 0 }, ...p,
});

const PAPER = "#F8F7F4", INK = "#1A1A18", FRAME = "#D8D4CB", FIGURE = "#A39E92";
const SPINE = 104, PAD_T = 56, PAD_B = 56, PAD_L = 64, PAD_R = 56;
const X0 = SPINE + PAD_L, CW = W - X0 - PAD_R; // content left and width (1056)
const SERIF = "Newsreader, Georgia, serif", SANS = "Inter, system-ui, sans-serif";

export const initialsOf = (name: string) =>
  name.replace(/^(dr|prof|professor|sir|dame|mr|mrs|ms)\.?\s+/i, "").split(/\s+/).filter(Boolean).map((w) => w[0]!.toUpperCase()).filter((c) => /[A-Z]/.test(c)).slice(0, 2).join("") || "?";

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const out: string[] = []; let line = "";
  for (const w of text.split(/\s+/).filter(Boolean)) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > max && line) { out.push(line); line = w; } else line = t;
  }
  if (line) out.push(line);
  return out;
}

function framePath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, shape: Thumb["shape"], r = 8) {
  const top = shape === "arch" ? w / 2 : r;
  ctx.beginPath();
  ctx.moveTo(x, y + h - r);
  ctx.lineTo(x, y + top);
  if (shape === "arch") ctx.arc(x + w / 2, y + top, w / 2, Math.PI, 0); else ctx.arcTo(x, y, x + w, y, r), ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.closePath();
}

/** A photo laid over a box: it covers the box, then zoom (1–3) and move (−1 to 1 across the spare room). */
function drawShot(ctx: CanvasRenderingContext2D, img: HTMLImageElement, s: Shot, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / img.width, h / img.height) * s.zoom;
  const dw = img.width * scale, dh = img.height * scale;
  ctx.drawImage(img, x + (w - dw) / 2 * (1 - s.x), y + (h - dh) / 2 * (1 - s.y), dw, dh);
}

function glyph(ctx: CanvasRenderingContext2D, id: PillarId, cx: number, cy: number) {
  ctx.fillStyle = PAPER; ctx.strokeStyle = PAPER; ctx.beginPath();
  if (id === "body") ctx.arc(cx, cy, 15, 0, Math.PI * 2), ctx.fill();
  else if (id === "medicine") ctx.fillRect(cx - 14, cy - 14, 28, 28);
  else if (id === "psychology") { ctx.moveTo(cx, cy - 15); ctx.lineTo(cx + 17, cy + 15); ctx.lineTo(cx - 17, cy + 15); ctx.closePath(); ctx.fill(); }
  else if (id === "philosophy") { ctx.moveTo(cx, cy - 17); ctx.lineTo(cx + 17, cy); ctx.lineTo(cx, cy + 17); ctx.lineTo(cx - 17, cy); ctx.closePath(); ctx.fill(); }
  else if (id === "history") { ctx.arc(cx, cy + 9, 17, Math.PI, 0); ctx.closePath(); ctx.fill(); }
  else { ctx.lineWidth = 6; ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.stroke(); }
}

/** Frame width and height for n frames across the content width, keeping the 304 × 420 shape of the design. */
export function frameBox(n: number, maxH: number) {
  const gap = n <= 1 ? 0 : n === 2 ? 96 : n === 3 ? 72 : n === 4 ? 48 : 36;
  const w = n === 1 ? 380 : n === 2 ? 330 : (CW - gap * (n - 1)) / n;
  const ratio = n <= 3 ? 420 / 304 : n === 4 ? 1.7 : 1.95; // narrower frames stand taller, so the row still fills the space
  return { w, h: Math.min(maxH, w * ratio), gap };
}

export function draw(ctx: CanvasRenderingContext2D, t: Thumb, imgs: Record<string, HTMLImageElement | undefined>) {
  const p = pillarOf(t.pillar);
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);

  // The spine.
  ctx.fillStyle = p.colour; ctx.fillRect(0, 0, SPINE, H);
  glyph(ctx, t.pillar, SPINE / 2, 48 + 16);
  ctx.save();
  ctx.translate(SPINE / 2, H - 48); ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = PAPER; ctx.font = `600 24px ${SANS}`; ctx.textBaseline = "middle"; ctx.textAlign = "left";
  (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = "3.8px";
  ctx.fillText(p.short.toUpperCase(), 0, 0);
  ctx.restore();

  // The title: up to three lines; the frames below make room for it.
  ctx.fillStyle = INK; ctx.font = `500 64px ${SERIF}`; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
  const lines = wrap(ctx, t.title.trim() || "Title of the class", CW).slice(0, 3);
  lines.forEach((l, i) => ctx.fillText(l, X0, PAD_T + 52 + i * 70));
  const titleBottom = PAD_T + lines.length * 70;

  if (t.kind === "topic") {
    const y = titleBottom + 32, h = H - PAD_B - y;
    ctx.save();
    framePath(ctx, X0, y, CW, h, "rounded", 14); ctx.fillStyle = FRAME; ctx.fill(); ctx.clip();
    const img = imgs.topic;
    if (img) drawShot(ctx, img, t.topic, X0, y, CW, h);
    else { ctx.fillStyle = "#5C574D"; ctx.font = `600 20px ${SANS}`; ctx.textAlign = "center"; ctx.fillText("TOPIC PICTURE", X0 + CW / 2, y + h / 2 + 7); }
    ctx.restore();
    ctx.restore();
    return;
  }

  // People: one to four frames, or four and a “+n” frame.
  const people = t.people.length ? t.people : [newPerson()];
  const extra = people.length > MAX_SHOWN ? people.length - MAX_SHOWN : 0;
  const shown = extra ? people.slice(0, MAX_SHOWN) : people;
  const slots = shown.length + (extra ? 1 : 0);
  const nameSize = slots <= 3 ? 30 : slots === 4 ? 26 : 22;
  const nameH = Math.round(nameSize * 1.2);
  ctx.font = `400 ${nameSize}px ${SERIF}`;
  const { w, gap } = frameBox(slots, 9999);
  const nameLines = Math.max(1, ...shown.map((s) => Math.min(2, wrap(ctx, s.name.trim() || " ", w).length)));
  const room = H - PAD_B - titleBottom - 40 - 16 - nameLines * nameH;
  const { h } = frameBox(slots, Math.max(160, room));
  const rowW = slots * w + (slots - 1) * gap;
  const left = slots >= 3 ? X0 : X0 + (CW - rowW) / 2;
  const top = H - PAD_B - nameLines * nameH - 16 - h;

  shown.forEach((s, i) => {
    const x = left + i * (w + gap);
    ctx.save();
    framePath(ctx, x, top, w, h, t.shape);
    const img = imgs[`p${i}`];
    const useInitials = s.look === "initials" || (s.look === "photo" && !img);
    ctx.fillStyle = useInitials ? p.tint : FRAME; ctx.fill(); ctx.clip();
    if (s.look === "photo" && img) drawShot(ctx, img, s, x, top, w, h);
    else if (useInitials) {
      ctx.fillStyle = p.colour; ctx.font = `500 ${Math.round(w * 0.42)}px ${SERIF}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(initialsOf(s.name), x + w / 2, top + h * 0.55);
    } else {
      // The design's grey figure, drawn in its own 100 × 130 box and anchored to the bottom.
      const k = Math.max(w / 100, h / 130); const ox = x + (w - 100 * k) / 2, oy = top + h - 130 * k;
      ctx.fillStyle = FIGURE;
      ctx.beginPath(); ctx.arc(ox + 50 * k, oy + 56 * k, 19 * k, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(ox + 8 * k, oy + 130 * k); ctx.bezierCurveTo(ox + 8 * k, oy + 100 * k, ox + 28 * k, oy + 86 * k, ox + 50 * k, oy + 86 * k);
      ctx.bezierCurveTo(ox + 72 * k, oy + 86 * k, ox + 92 * k, oy + 100 * k, ox + 92 * k, oy + 130 * k); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = INK; ctx.font = `400 ${nameSize}px ${SERIF}`; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    wrap(ctx, s.name.trim(), w).slice(0, 2).forEach((l, j) => ctx.fillText(l, x + w / 2, top + h + 16 + nameSize + j * nameH));
  });
  if (extra) {
    const x = left + shown.length * (w + gap);
    ctx.save(); framePath(ctx, x, top, w, h, t.shape); ctx.fillStyle = p.colour; ctx.fill(); ctx.restore();
    ctx.fillStyle = PAPER; ctx.font = `500 ${Math.round(w * 0.4)}px ${SERIF}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(`+${extra}`, x + w / 2, top + h * 0.55);
    ctx.fillStyle = INK; ctx.font = `400 ${nameSize}px ${SERIF}`; ctx.textBaseline = "alphabetic";
    ctx.fillText(`and ${extra} more`, x + w / 2, top + h + 16 + nameSize);
  }
  ctx.restore();
}

/** Shrinks an uploaded photo so it can be kept in the browser (and later in storage) without bloating. */
export function shrink(file: File, max = 900): Promise<string> {
  return new Promise((ok, fail) => {
    const r = new FileReader();
    r.onerror = () => fail(r.error);
    r.onload = () => {
      const img = new Image();
      img.onerror = () => fail(new Error("Not a picture"));
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
        ok(c.toDataURL("image/jpeg", 0.85));
      };
      img.src = r.result as string;
    };
    r.readAsDataURL(file);
  });
}

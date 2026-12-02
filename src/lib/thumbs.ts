// Class thumbnails (owner, 2 Dec 2026). Each style is a separate "set" of templates, all from Claude Design's
// 20 thumbnail designs (measurements copied from their files; 1280 × 720). Some styles have a speakers version
// and a topic-picture version (Spine 06/18, Plinth 07/17, Rule and bricks 09/20, Slanted panel 11/19,
// Arcade 01 with Arch window 16); the rest are speakers only. One drawing routine makes the on-screen preview
// and the downloaded PNG, so they always match.
import { PILLARS, pillarOf, type PillarId } from "./content";

export type Shot = { photo?: string; zoom: number; x: number; y: number };
export type Person = Shot & { name: string; look: "photo" | "initials" | "figure" };
export type StyleId =
  | "spine" | "arcade" | "lead" | "triptych" | "programme" | "names" | "plinth" | "belt" | "bricks"
  | "field" | "slanted" | "corners" | "sloping-belt" | "sloping-plinth" | "hatched";
export type Thumb = {
  style: StyleId;
  kind: "people" | "topic";
  pillar: PillarId;
  title: string;
  shape: "arch" | "rounded";
  people: Person[];
  topic: Shot;
};

export const W = 1280, H = 720;
export const MAX_SHOWN = 4; // five or more people: four frames and a “+n” frame

type Box = { x: number; y: number; w: number; h: number };
type P = ReturnType<typeof pillarOf>;
type Ctx = CanvasRenderingContext2D;

/** What each style is called, and whether it has a speakers and/or a topic-picture version. */
/** editorial: diagonal styles, kept for the Curator’s Bench (owner, 2 Dec 2026); the straight-edged ones are for everyone who makes classes. */
export const STYLES: { id: StyleId; name: string; design: string; people: boolean; topic: boolean; note?: string; editorial?: boolean }[] = [
  { id: "spine", name: "Spine", design: "06 / 18", people: true, topic: true },
  { id: "plinth", name: "Plinth", design: "07 / 17", people: true, topic: true },
  { id: "bricks", name: "Rule and bricks", design: "09 / 20", people: true, topic: true },
  { id: "slanted", name: "Slanted panel", design: "11 / 19", people: true, topic: true, editorial: true },
  { id: "arcade", name: "Arcade · Arch window", design: "01 / 16", people: true, topic: true },
  { id: "lead", name: "Lead and others", design: "02", people: true, topic: false, note: "The first speaker is shown largest." },
  { id: "triptych", name: "Triptych", design: "03", people: true, topic: false },
  { id: "programme", name: "Programme", design: "04", people: true, topic: false },
  { id: "names", name: "Names only", design: "05", people: true, topic: false, note: "This style leaves out the title." },
  { id: "belt", name: "Belt", design: "08", people: true, topic: false },
  { id: "field", name: "Colour field", design: "10", people: true, topic: false },
  { id: "corners", name: "Corners", design: "12", people: true, topic: false, editorial: true },
  { id: "sloping-belt", name: "Sloping belt", design: "13", people: true, topic: false, editorial: true },
  { id: "sloping-plinth", name: "Sloping plinth", design: "14", people: true, topic: false, editorial: true },
  { id: "hatched", name: "Hatched band", design: "15", people: true, topic: false, editorial: true },
];
export const styleOf = (id: string) => STYLES.find((s) => s.id === id) ?? STYLES[0];
/** The styles someone may use: everyone gets the straight-edged ones; the editorial side also gets the diagonal ones. */
export const stylesFor = (editorial: boolean) => STYLES.filter((s) => editorial || !s.editorial);

export const newPerson = (name = ""): Person => ({ name, look: "initials", zoom: 1, x: 0, y: 0 });
export const blankThumb = (p: Partial<Thumb> = {}): Thumb => ({
  style: "spine", kind: "people", pillar: "body", title: "", shape: "arch",
  people: [newPerson()], topic: { zoom: 1, x: 0, y: 0 }, ...p,
});

const PAPER = "#F8F7F4", INK = "#1A1A18", FRAME = "#D8D4CB", FIGURE = "#A39E92";
const SERIF = "Newsreader, Georgia, serif", SANS = "Inter, system-ui, sans-serif";

export const initialsOf = (name: string) =>
  name.replace(/^(dr|prof|professor|sir|dame|mr|mrs|ms)\.?\s+/i, "").split(/\s+/).filter(Boolean).map((w) => w[0]!.toUpperCase()).filter((c) => /[A-Z]/.test(c)).slice(0, 2).join("") || "?";

const spacing = (ctx: Ctx, px: number) => { (ctx as Ctx & { letterSpacing?: string }).letterSpacing = `${px}px`; };

function wrap(ctx: Ctx, text: string, max: number): string[] {
  const out: string[] = []; let line = "";
  for (const w of text.split(/\s+/).filter(Boolean)) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > max && line) { out.push(line); line = w; } else line = t;
  }
  if (line) out.push(line);
  return out;
}

/** Text in a box: wraps, shrinks a step at a time until it fits the box's height (and line limit). */
function textBox(ctx: Ctx, text: string, b: Box, o: { size: number; lh: number; weight?: number; colour: string; align?: CanvasTextAlign; valign?: "top" | "middle" | "bottom"; maxLines?: number; italic?: boolean }) {
  let size = o.size, lh = o.lh, lines: string[] = [];
  for (let k = 0; k < 6; k++) {
    ctx.font = `${o.italic ? "italic " : ""}${o.weight ?? 500} ${size}px ${SERIF}`;
    lines = wrap(ctx, text, b.w);
    if (lines.length * lh <= b.h && lines.length <= (o.maxLines ?? 4)) break;
    size = Math.round(size * 0.9); lh = Math.round(lh * 0.9);
  }
  lines = lines.slice(0, Math.max(1, Math.floor(b.h / lh)));
  const total = lines.length * lh;
  const y0 = o.valign === "bottom" ? b.y + b.h - total : o.valign === "middle" ? b.y + (b.h - total) / 2 : b.y;
  ctx.fillStyle = o.colour; ctx.textAlign = o.align ?? "left"; ctx.textBaseline = "alphabetic"; spacing(ctx, -size * 0.015);
  const x = o.align === "center" ? b.x + b.w / 2 : o.align === "right" ? b.x + b.w : b.x;
  lines.forEach((l, i) => ctx.fillText(l, x, y0 + i * lh + lh * 0.78));
  spacing(ctx, 0);
  return { bottom: y0 + total, top: y0 };
}

function glyph(ctx: Ctx, id: PillarId, cx: number, cy: number, r: number, colour: string) {
  ctx.fillStyle = colour; ctx.strokeStyle = colour; ctx.beginPath();
  if (id === "body") { ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); }
  else if (id === "medicine") ctx.fillRect(cx - r * 0.92, cy - r * 0.92, r * 1.84, r * 1.84);
  else if (id === "psychology") { ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r * 1.1, cy + r); ctx.lineTo(cx - r * 1.1, cy + r); ctx.closePath(); ctx.fill(); }
  else if (id === "philosophy") { ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r, cy); ctx.closePath(); ctx.fill(); }
  else if (id === "history") { ctx.arc(cx, cy + r * 0.55, r * 1.15, Math.PI, 0); ctx.closePath(); ctx.fill(); }
  else { ctx.lineWidth = r * 0.42; ctx.arc(cx, cy, r * 0.8, 0, Math.PI * 2); ctx.stroke(); }
}

/** The pillar label: glyph and name in small capitals. x is its left, centre or right edge, y its middle. */
function label(ctx: Ctx, p: P, x: number, y: number, colour: string, align: "left" | "center" | "right" = "left") {
  ctx.font = `600 22px ${SANS}`; spacing(ctx, 3.1);
  const text = p.short.toUpperCase(), tw = ctx.measureText(text).width, gw = 24, gap = 14, all = gw + gap + tw;
  const left = align === "left" ? x : align === "center" ? x - all / 2 : x - all;
  glyph(ctx, p.id, left + 12, y, 12, colour);
  ctx.fillStyle = colour; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(text, left + gw + gap, y + 1);
  spacing(ctx, 0);
}

/** A frame outline. top: the arch, a small radius, or none; flat: square bottom corners. */
function framePath(ctx: Ctx, x: number, y: number, w: number, h: number, top: "arch" | number, bottom = 8, corners?: [number, number, number, number]) {
  const [tl, tr, br, bl] = corners ?? (top === "arch" ? [w / 2, w / 2, bottom, bottom] : [top, top, bottom, bottom]);
  ctx.beginPath();
  ctx.moveTo(x, y + h - bl); ctx.lineTo(x, y + tl);
  if (top === "arch" && !corners) ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  else { ctx.arcTo(x, y, x + w, y, tl); ctx.arcTo(x + w, y, x + w, y + h, tr); }
  ctx.lineTo(x + w, y + h - br);
  ctx.arcTo(x + w, y + h, x, y + h, br); ctx.arcTo(x, y + h, x, y, bl);
  ctx.closePath();
}

function drawShot(ctx: Ctx, img: HTMLImageElement, s: Shot, b: Box) {
  const scale = Math.max(b.w / img.width, b.h / img.height) * s.zoom;
  const dw = img.width * scale, dh = img.height * scale;
  ctx.drawImage(img, b.x + (b.w - dw) / 2 * (1 - s.x), b.y + (b.h - dh) / 2 * (1 - s.y), dw, dh);
}

function figure(ctx: Ctx, b: Box) {
  const k = Math.max(b.w / 100, b.h / 130), ox = b.x + (b.w - 100 * k) / 2, oy = b.y + b.h - 130 * k;
  ctx.fillStyle = FIGURE;
  ctx.beginPath(); ctx.arc(ox + 50 * k, oy + 56 * k, 19 * k, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(ox + 8 * k, oy + 130 * k); ctx.bezierCurveTo(ox + 8 * k, oy + 100 * k, ox + 28 * k, oy + 86 * k, ox + 50 * k, oy + 86 * k);
  ctx.bezierCurveTo(ox + 72 * k, oy + 86 * k, ox + 92 * k, oy + 100 * k, ox + 92 * k, oy + 130 * k); ctx.closePath(); ctx.fill();
}

type Imgs = Record<string, HTMLImageElement | undefined>;
type FrameOpts = { top: "arch" | number; bottom?: number; fill: string; corners?: [number, number, number, number] };

/** One person's frame: photo, initials or the plain figure, clipped to the frame shape. */
function personFrame(ctx: Ctx, t: Thumb, p: P, s: Person, img: HTMLImageElement | undefined, b: Box, o: FrameOpts) {
  ctx.save();
  framePath(ctx, b.x, b.y, b.w, b.h, o.top, o.bottom ?? 8, o.corners);
  const initials = s.look === "initials" || (s.look === "photo" && !img);
  ctx.fillStyle = initials ? (o.fill === FRAME ? p.tint : o.fill) : o.fill; ctx.fill(); ctx.clip();
  if (s.look === "photo" && img) drawShot(ctx, img, s, b);
  else if (initials) {
    ctx.fillStyle = p.colour; ctx.font = `500 ${Math.round(Math.min(b.w * 0.42, b.h * 0.34))}px ${SERIF}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(initialsOf(s.name), b.x + b.w / 2, b.y + b.h * (o.top === "arch" ? 0.56 : 0.5));
  } else figure(ctx, b);
  ctx.restore();
  void t;
}

function plusFrame(ctx: Ctx, p: P, n: number, b: Box, o: FrameOpts, onColour = false) {
  ctx.save(); framePath(ctx, b.x, b.y, b.w, b.h, o.top, o.bottom ?? 8, o.corners); ctx.fillStyle = onColour ? PAPER : p.colour; ctx.fill(); ctx.restore();
  ctx.fillStyle = onColour ? p.colour : PAPER; ctx.font = `500 ${Math.round(Math.min(b.w * 0.4, b.h * 0.3))}px ${SERIF}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(`+${n}`, b.x + b.w / 2, b.y + b.h * 0.55);
}

/** The usual row of frames inside a box, with names above, below or none. */
function row(ctx: Ctx, t: Thumb, p: P, imgs: Imgs, box: Box, o: {
  w: number; h: number; gap: number; names: "below" | "above" | "none"; nameSize: number; nameColour?: string;
  align?: "center" | "left" | "right"; valign?: "top" | "middle" | "bottom"; frame: FrameOpts; bar?: boolean; plusOnColour?: boolean;
}) {
  const people = t.people.length ? t.people : [newPerson()];
  const extra = people.length > MAX_SHOWN ? people.length - MAX_SHOWN : 0;
  const shown = extra ? people.slice(0, MAX_SHOWN) : people;
  const slots = shown.length + (extra ? 1 : 0);
  // Narrower and taller frames as the count grows, so the row keeps its width (the design is drawn for three).
  const k = slots <= 3 ? 1 : slots === 4 ? 0.8 : 0.66;
  const gap = o.gap * (slots <= 3 ? 1 : 0.7);
  const nameSize = Math.round(o.nameSize * (slots <= 3 ? 1 : slots === 4 ? 0.88 : 0.76));
  const nameH = Math.round(nameSize * 1.25);
  const nameRoom = o.names === "none" ? 0 : nameH + 16;
  let w = Math.min(o.w * (slots < 3 ? 1.08 : k), (box.w - gap * (slots - 1)) / slots);
  let h = Math.min(o.h * (slots <= 3 ? 1 : 0.98), box.h - nameRoom);
  if (w > h * 0.9) w = h * 0.9;
  if (slots > 3) h = Math.min(box.h - nameRoom, Math.max(h, w * 1.7));
  const rowW = slots * w + (slots - 1) * gap;
  const left = o.align === "left" ? box.x : o.align === "right" ? box.x + box.w - rowW : box.x + (box.w - rowW) / 2;
  const blockH = h + nameRoom + (o.bar ? 24 : 0);
  const top0 = o.valign === "top" ? box.y : o.valign === "middle" ? box.y + (box.h - blockH) / 2 : box.y + box.h - blockH;
  const frameY = o.names === "above" ? top0 + nameRoom : top0;
  const nameY = o.names === "above" ? top0 : frameY + h + 16 + (o.bar ? 24 : 0);
  const nameAt = (x: number, text: string) => {
    if (o.names === "none") return;
    ctx.fillStyle = o.nameColour ?? INK; ctx.font = `400 ${nameSize}px ${SERIF}`; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    const lines = wrap(ctx, text, w + gap * 0.8);
    ctx.fillText(lines.length > 1 ? `${lines[0]}…` : (lines[0] ?? ""), x + w / 2, nameY + nameSize);
  };
  shown.forEach((s, i) => {
    const x = left + i * (w + gap);
    personFrame(ctx, t, p, s, imgs[`p${i}`], { x, y: frameY, w, h }, o.frame);
    if (o.bar) { ctx.fillStyle = p.colour; ctx.fillRect(x, frameY + h + 14, w, 10); }
    nameAt(x, s.name.trim());
  });
  if (extra) {
    const x = left + shown.length * (w + gap);
    plusFrame(ctx, p, extra, { x, y: frameY, w, h }, o.frame, o.plusOnColour);
    nameAt(x, `and ${extra} more`);
  }
}

/** Names as a short list (for styles that print them beside the picture). */
function nameList(ctx: Ctx, t: Thumb, b: Box, size: number, lh: number, colour: string, valign: "top" | "bottom" = "bottom") {
  const names = t.people.map((x) => x.name.trim()).filter(Boolean);
  const list = names.length > 4 ? [...names.slice(0, 3), `and ${names.length - 3} more`] : names;
  if (!list.length) return;
  ctx.font = `400 ${size}px ${SERIF}`; ctx.fillStyle = colour; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  const y0 = valign === "bottom" ? b.y + b.h - list.length * lh : b.y;
  list.forEach((n, i) => ctx.fillText(wrap(ctx, n, b.w)[0] ?? n, b.x, y0 + i * lh + lh * 0.78));
}

function topicBox(ctx: Ctx, t: Thumb, img: HTMLImageElement | undefined, b: Box, frame: Omit<FrameOpts, "fill">) {
  ctx.save();
  framePath(ctx, b.x, b.y, b.w, b.h, frame.top, frame.bottom ?? 14, frame.corners);
  ctx.fillStyle = FRAME; ctx.fill(); ctx.clip();
  if (img) drawShot(ctx, img, t.topic, b);
  else { ctx.fillStyle = "#5C574D"; ctx.font = `600 20px ${SANS}`; spacing(ctx, 2.8); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("TOPIC PICTURE", b.x + b.w / 2, b.y + b.h / 2); spacing(ctx, 0); }
  ctx.restore();
}

const poly = (ctx: Ctx, pts: number[], fill: string) => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
const bricks = (ctx: Ctx, y: number, h: number) => { const w = (W - 5 * 4) / 6; PILLARS.forEach((q, i) => { ctx.fillStyle = q.colour; ctx.fillRect(i * (w + 4), y, w, h); }); };
const title = (t: Thumb) => t.title.trim() || "Title of the class";
const shape = (t: Thumb, bottom = 8): FrameOpts["top"] => (t.shape === "arch" ? "arch" : Math.max(bottom, 14));

/* ---------- The styles ---------- */

function spine(ctx: Ctx, t: Thumb, p: P, imgs: Imgs) {
  ctx.fillStyle = p.colour; ctx.fillRect(0, 0, 104, H);
  glyph(ctx, p.id, 52, 64, 16, PAPER);
  ctx.save(); ctx.translate(52, H - 48); ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = PAPER; ctx.font = `600 24px ${SANS}`; ctx.textBaseline = "middle"; ctx.textAlign = "left"; spacing(ctx, 3.8);
  ctx.fillText(p.short.toUpperCase(), 0, 0); ctx.restore(); spacing(ctx, 0);
  const tb = textBox(ctx, title(t), { x: 168, y: 56, w: 1056, h: 210 }, { size: 64, lh: 70, colour: INK, maxLines: 3 });
  if (t.kind === "topic") return topicBox(ctx, t, imgs.topic, { x: 168, y: tb.bottom + 32, w: 1056, h: H - 56 - tb.bottom - 32 }, { top: 14, bottom: 14 });
  row(ctx, t, p, imgs, { x: 168, y: tb.bottom + 40, w: 1056, h: H - 56 - tb.bottom - 40 }, { w: 304, h: 420, gap: 72, names: "below", nameSize: 30, frame: { top: shape(t), fill: FRAME } });
}

function plinth(ctx: Ctx, t: Thumb, p: P, imgs: Imgs) {
  if (t.kind === "topic") topicBox(ctx, t, imgs.topic, { x: 0, y: 0, w: W, h: 544 }, { top: 0, bottom: 0 });
  else row(ctx, t, p, imgs, { x: 56, y: 64, w: 1168, h: 480 }, { w: 280, h: 420, gap: 48, names: "above", nameSize: 28, frame: { top: t.shape === "arch" ? "arch" : 14, bottom: 0, fill: FRAME } });
  ctx.fillStyle = p.colour; ctx.fillRect(0, 544, W, 176);
  label(ctx, p, W - 56, 632, PAPER, "right");
  textBox(ctx, title(t), { x: 56, y: 560, w: 900, h: 144 }, { size: 60, lh: 66, colour: PAPER, valign: "middle", maxLines: 2 });
}

function bricksStyle(ctx: Ctx, t: Thumb, p: P, imgs: Imgs) {
  ctx.fillStyle = p.colour; ctx.fillRect(0, 0, W, 20);
  bricks(ctx, 700, 20);
  if (t.kind === "topic") {
    topicBox(ctx, t, imgs.topic, { x: 220, y: 56, w: 840, h: 460 }, { top: 6, bottom: 6 });
    label(ctx, p, W / 2, 556, p.colour, "center");
    textBox(ctx, title(t), { x: 120, y: 582, w: 1040, h: 106 }, { size: 52, lh: 58, colour: INK, align: "center", maxLines: 2 });
    return;
  }
  label(ctx, p, 56, 72, p.colour);
  textBox(ctx, title(t), { x: 56, y: 120, w: 444, h: 330 }, { size: 72, lh: 78, colour: INK, valign: "middle", maxLines: 4 });
  nameList(ctx, t, { x: 56, y: 460, w: 444, h: 200 }, 28, 36, INK);
  row(ctx, t, p, imgs, { x: 528, y: 40, w: 696, h: 640 }, { w: 216, h: 330, gap: 24, names: "none", nameSize: 28, valign: "middle", frame: { top: shape(t), fill: FRAME } });
}

function slanted(ctx: Ctx, t: Thumb, p: P, imgs: Imgs) {
  if (t.kind === "topic") topicBox(ctx, t, imgs.topic, { x: 440, y: 0, w: 840, h: H }, { top: 0, bottom: 0 });
  poly(ctx, [0, 0, 600, 0, 460, 720, 0, 720], p.colour);
  label(ctx, p, 56, 72, PAPER);
  textBox(ctx, title(t), { x: 56, y: 120, w: 400, h: 360 }, { size: 64, lh: 70, colour: PAPER, valign: "middle", maxLines: 5 });
  nameList(ctx, t, { x: 56, y: 480, w: 380, h: 184 }, 28, 36, PAPER);
  if (t.kind === "people") row(ctx, t, p, imgs, { x: 560, y: 56, w: 664, h: 608 }, { w: 196, h: 330, gap: 24, names: "none", nameSize: 28, align: "right", valign: "middle", frame: { top: shape(t), fill: FRAME } });
}

function arcade(ctx: Ctx, t: Thumb, p: P, imgs: Imgs) {
  if (t.kind === "topic") {
    label(ctx, p, 56, 72, p.colour);
    textBox(ctx, title(t), { x: 56, y: 120, w: 620, h: 400 }, { size: 80, lh: 86, colour: INK, valign: "middle", maxLines: 4 });
    const names = t.people.map((x) => x.name.trim()).filter(Boolean);
    if (names.length) { ctx.fillStyle = p.colour; ctx.fillRect(56, 600, 620, 2); nameList(ctx, { ...t, people: t.people.slice(0, 2) }, { x: 56, y: 618, w: 620, h: 46 }, 30, 38, INK, "top"); }
    return topicBox(ctx, t, imgs.topic, { x: 784, y: 56, w: 440, h: 608 }, { top: "arch", bottom: 10 });
  }
  label(ctx, p, 56, 64, p.colour);
  ctx.font = `italic 400 26px ${SERIF}`; ctx.fillStyle = INK; ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillText("Best in Class", W - 56, 64);
  const tb = textBox(ctx, title(t), { x: 56, y: 540, w: 1168, h: 132 }, { size: 60, lh: 66, colour: INK, align: "center", valign: "bottom", maxLines: 2 });
  row(ctx, t, p, imgs, { x: 56, y: 120, w: 1168, h: tb.top - 120 - 24 }, { w: 256, h: 352, gap: 40, names: "below", nameSize: 30, valign: "top", frame: { top: shape(t), fill: p.tint } });
}

function lead(ctx: Ctx, t: Thumb, p: P, imgs: Imgs) {
  label(ctx, p, 56, 72, p.colour);
  textBox(ctx, title(t), { x: 56, y: 120, w: 556, h: 330 }, { size: 76, lh: 82, colour: INK, valign: "middle", maxLines: 4 });
  ctx.fillStyle = p.colour; ctx.fillRect(56, 470, 556, 2);
  nameList(ctx, t, { x: 56, y: 492, w: 556, h: 172 }, 30, 38, INK, "top");
  const people = t.people.length ? t.people : [newPerson()];
  const f: FrameOpts = { top: shape(t), fill: p.tint, bottom: 10 };
  if (people.length === 1) return personFrame(ctx, t, p, people[0], imgs.p0, { x: 760, y: 56, w: 400, h: 608 }, f);
  personFrame(ctx, t, p, people[0], imgs.p0, { x: 668, y: 96, w: 340, h: 528 }, f);
  const rest = people.slice(1), small = rest.length > 2 ? 2 : rest.length;
  for (let i = 0; i < small; i++) {
    const b = { x: 1040, y: small === 1 ? 234 : 96 + i * 276, w: 184, h: 252 };
    if (i === 1 && rest.length > 2) plusFrame(ctx, p, rest.length - 1, b, { ...f, bottom: 8 });
    else personFrame(ctx, t, p, rest[i], imgs[`p${i + 1}`], b, { ...f, bottom: 8 });
  }
}

function triptych(ctx: Ctx, t: Thumb, p: P, imgs: Imgs) {
  label(ctx, p, 56, 72, p.colour);
  textBox(ctx, title(t), { x: 56, y: 120, w: 446, h: 360 }, { size: 68, lh: 74, colour: INK, valign: "middle", maxLines: 5 });
  nameList(ctx, t, { x: 56, y: 500, w: 446, h: 164 }, 28, 36, INK);
  const people = t.people.length ? t.people : [newPerson()];
  const extra = people.length > MAX_SHOWN ? people.length - MAX_SHOWN : 0;
  const shown = extra ? people.slice(0, MAX_SHOWN) : people, n = shown.length + (extra ? 1 : 0);
  const gap = 6, w = (666 - gap * (n - 1)) / n;
  for (let i = 0; i < n; i++) {
    const corners: [number, number, number, number] = [i === 0 ? 16 : 0, i === n - 1 ? 16 : 0, i === n - 1 ? 16 : 0, i === 0 ? 16 : 0];
    const b = { x: 558 + i * (w + gap), y: 56, w, h: 608 }, f: FrameOpts = { top: 0, fill: p.tint, corners };
    if (extra && i === n - 1) plusFrame(ctx, p, extra, b, f); else personFrame(ctx, t, p, shown[i], imgs[`p${i}`], b, f);
  }
}

function programme(ctx: Ctx, t: Thumb, p: P, imgs: Imgs) {
  ctx.fillStyle = p.colour; ctx.fillRect(0, 0, W, H);
  // The column from the design, faint, top right.
  ctx.strokeStyle = "rgba(248,247,244,0.35)"; ctx.lineWidth = 2;
  ctx.strokeRect(1104, 58, 64, 8); ctx.strokeRect(1112, 66, 48, 6);
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(1116 + i * 10, 74); ctx.lineTo(1116 + i * 10, 166); ctx.stroke(); }
  ctx.strokeRect(1108, 166, 56, 8);
  label(ctx, p, 56, 72, PAPER);
  textBox(ctx, title(t), { x: 56, y: 132, w: 900, h: 310 }, { size: 92, lh: 98, colour: PAPER, maxLines: 3 });
  ctx.fillStyle = "rgba(248,247,244,0.4)"; ctx.fillRect(56, 480, 1168, 1);
  const people = t.people.length ? t.people : [newPerson()];
  const extra = people.length > 4 ? people.length - 3 : 0;
  const shown = extra ? people.slice(0, 3) : people, n = shown.length + (extra ? 1 : 0);
  const colW = (1168 - 32 * (n - 1)) / n, fw = n > 3 ? 100 : 120, fh = n > 3 ? 130 : 156;
  const f: FrameOpts = { top: shape(t, 6), fill: p.tint, bottom: 6 };
  for (let i = 0; i < n; i++) {
    const x = 56 + i * (colW + 32), b = { x, y: 664 - fh, w: fw, h: fh };
    const name = extra && i === n - 1 ? `and ${extra} more` : shown[i].name.trim();
    if (extra && i === n - 1) plusFrame(ctx, p, extra, b, f, true); else personFrame(ctx, t, p, shown[i], imgs[`p${i}`], b, f);
    ctx.fillStyle = PAPER; ctx.font = `400 ${n > 3 ? 26 : 30}px ${SERIF}`; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    const lines = wrap(ctx, name, colW - fw - 20).slice(0, 2);
    lines.forEach((l, j) => ctx.fillText(l, x + fw + 20, 664 - (lines.length - 1 - j) * 36 - 6));
  }
}

function namesOnly(ctx: Ctx, t: Thumb, p: P, imgs: Imgs) {
  ctx.fillStyle = p.tint; ctx.fillRect(0, 0, W, H);
  row(ctx, t, p, imgs, { x: 112, y: 64, w: 1056, h: 520 }, { w: 320, h: 424, gap: 48, names: "below", nameSize: 34, valign: "top", frame: { top: shape(t, 10), fill: PAPER, bottom: 10 } });
  label(ctx, p, W / 2, 640, p.colour, "center");
}

function belt(ctx: Ctx, t: Thumb, p: P, imgs: Imgs, sloping = false) {
  if (sloping) poly(ctx, [0, 300, 1280, 180, 1280, 480, 0, 600], p.colour); else { ctx.fillStyle = p.colour; ctx.fillRect(0, 212, W, 320); }
  const tb = textBox(ctx, title(t), { x: 56, y: 64, w: 1168, h: 140 }, { size: 60, lh: 66, colour: INK, maxLines: 2 });
  label(ctx, p, 56, sloping ? 430 : 372, PAPER);
  row(ctx, t, p, imgs, { x: 304, y: tb.bottom + 42, w: 920, h: H - 56 - tb.bottom - 42 }, { w: 280, h: 400, gap: 40, names: "below", nameSize: 28, valign: "top", frame: { top: t.shape === "arch" ? "arch" : 14, bottom: 14, fill: FRAME } });
}

function field(ctx: Ctx, t: Thumb, p: P, imgs: Imgs) {
  ctx.fillStyle = p.colour; ctx.fillRect(0, 0, 480, H);
  label(ctx, p, 56, 72, PAPER);
  textBox(ctx, title(t), { x: 56, y: 120, w: 368, h: 380 }, { size: 72, lh: 78, colour: PAPER, valign: "middle", maxLines: 5 });
  nameList(ctx, t, { x: 56, y: 500, w: 368, h: 164 }, 28, 36, PAPER);
  row(ctx, t, p, imgs, { x: 536, y: 56, w: 688, h: 608 }, { w: 208, h: 360, gap: 32, names: "none", nameSize: 28, valign: "middle", bar: true, frame: { top: shape(t, 6), fill: FRAME, bottom: 6 } });
}

function corners(ctx: Ctx, t: Thumb, p: P, imgs: Imgs) {
  poly(ctx, [760, 0, 1280, 0, 1280, 520], p.colour);
  poly(ctx, [0, 570, 150, 720, 0, 720], p.colour);
  label(ctx, p, W - 56, 72, PAPER, "right");
  const tb = textBox(ctx, title(t), { x: 56, y: 56, w: 820, h: 140 }, { size: 60, lh: 66, colour: INK, maxLines: 2 });
  row(ctx, t, p, imgs, { x: 56, y: tb.bottom + 38, w: 1168, h: H - 56 - tb.bottom - 38 }, { w: 272, h: 400, gap: 40, names: "below", nameSize: 30, valign: "top", frame: { top: shape(t), fill: FRAME } });
}

function slopingPlinth(ctx: Ctx, t: Thumb, p: P, imgs: Imgs) {
  poly(ctx, [0, 560, 1280, 440, 1280, 720, 0, 720], p.colour);
  row(ctx, t, p, imgs, { x: 56, y: 64, w: 1168, h: 500 }, { w: 264, h: 440, gap: 40, names: "above", nameSize: 28, valign: "top", frame: { top: shape(t), fill: FRAME } });
  label(ctx, p, W - 56, 645, PAPER, "right");
  textBox(ctx, title(t), { x: 56, y: 590, w: 860, h: 86 }, { size: 56, lh: 62, colour: PAPER, valign: "bottom", maxLines: 1 });
}

function hatched(ctx: Ctx, t: Thumb, p: P, imgs: Imgs) {
  ctx.save(); ctx.fillStyle = p.tint; ctx.fillRect(0, 240, W, 280);
  ctx.beginPath(); ctx.rect(0, 240, W, 280); ctx.clip();
  ctx.strokeStyle = p.colour; ctx.lineWidth = 3;
  for (let x = -300; x < W + 300; x += 16 * Math.SQRT2) { ctx.beginPath(); ctx.moveTo(x, 240); ctx.lineTo(x + 280, 520); ctx.stroke(); }
  ctx.restore();
  label(ctx, p, W / 2, 72, p.colour, "center");
  const tb = textBox(ctx, title(t), { x: 56, y: 104, w: 1168, h: 70 }, { size: 60, lh: 66, colour: INK, align: "center", maxLines: 1 });
  row(ctx, t, p, imgs, { x: 56, y: tb.bottom + 30, w: 1168, h: H - 56 - tb.bottom - 30 }, { w: 280, h: 360, gap: 40, names: "below", nameSize: 28, valign: "top", frame: { top: shape(t), fill: FRAME } });
}

export function draw(ctx: Ctx, t: Thumb, imgs: Imgs) {
  const p = pillarOf(t.pillar);
  const st = styleOf(t.style);
  const kind = st.topic && t.kind === "topic" ? "topic" : st.people ? "people" : "topic";
  const tt = { ...t, kind } as Thumb;
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  switch (st.id) {
    case "spine": spine(ctx, tt, p, imgs); break;
    case "plinth": plinth(ctx, tt, p, imgs); break;
    case "bricks": bricksStyle(ctx, tt, p, imgs); break;
    case "slanted": slanted(ctx, tt, p, imgs); break;
    case "arcade": arcade(ctx, tt, p, imgs); break;
    case "lead": lead(ctx, tt, p, imgs); break;
    case "triptych": triptych(ctx, tt, p, imgs); break;
    case "programme": programme(ctx, tt, p, imgs); break;
    case "names": namesOnly(ctx, tt, p, imgs); break;
    case "belt": belt(ctx, tt, p, imgs); break;
    case "sloping-belt": belt(ctx, tt, p, imgs, true); break;
    case "field": field(ctx, tt, p, imgs); break;
    case "corners": corners(ctx, tt, p, imgs); break;
    case "sloping-plinth": slopingPlinth(ctx, tt, p, imgs); break;
    case "hatched": hatched(ctx, tt, p, imgs); break;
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

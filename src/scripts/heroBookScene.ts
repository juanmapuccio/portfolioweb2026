// WebGL manga book for the hero, with no library. Five pages, two turns as the hero scrolls: the cover turns to
// white and yellow | green and blue, then that leaf turns to red | black. Each belt page shows its years and role
// in large type. Pages are flat ink drawings on paper: unlit, no shadows, no gradients (DESIGN.md).
import { BELT_EFFECT, INK_BLACK, impactRays, streaks, type BeltEffect } from './heroBookImpact';
import { follow, FOLLOW_DESKTOP, FOLLOW_TOUCH } from './follow';
import type { HeroBookData, HeroBookPage, HeroBookBelt } from './heroBook';
import { DETAIL_STROKE, MARK_BAND, MARK_KNOT, MARK_KNOT_PART, MARK_TAILS, MARK_W, type MarkPart } from '../components/tul/beltMarkShape';

type GL = WebGLRenderingContext | WebGL2RenderingContext;

interface Options {
  hero: HTMLElement;
  canvas: HTMLCanvasElement;
  gl: GL;
  data: HeroBookData;
}

interface Palette {
  paper: string;
  ink: string;
  inkSoft: string;
  gold: string;
  beltKey: string;
  belts: Record<HeroBookBelt, string>;
  display: string;
  body: string;
}

// Page geometry, in page widths: the spine is x = 0, a page is 1 wide and 4/3 tall.
const PAGE_H = 4 / 3;
const COLS = 28;
const ROWS = 6;
const CURL = 1.15;
const STACK_GAP = 0.006;
const FOV = (28 * Math.PI) / 180;

// Scroll timeline (hero progress 0..1): when the cover and each leaf turn.
const TURNS: readonly [number, number][] = [
  [0.1, 0.46],
  [0.54, 0.9]
];

// On a portrait canvas (phones, tablets upright) the spread is too small to read, so the camera frames one page
// at a time: it follows each leaf onto the left page, then pans across the spine to the right page.
const SINGLE_TURNS: readonly [number, number][] = [
  [0.06, 0.28],
  [0.52, 0.74]
];
const SINGLE_PANS: readonly [number, number][] = [
  [0.36, 0.46],
  [0.82, 0.92]
];

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
// Gives the page back to input and paint between two heavy steps (a page is tens of milliseconds of canvas work).
const nextTask = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));
const smooth = (x: number): number => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const ease = (p: number, [a, b]: readonly [number, number]): number => smooth(clamp01((p - a) / (b - a)));

interface Pose {
  /** How far each leaf has turned, 0..1. */
  turns: number[];
  /** 0 closed, 1 open: how wide the content is. */
  open: number;
  /** 0 tilted cover, 1 flat. */
  settle: number;
  /** Book x at the centre of the frame: 0.5 the right page, 0 the spine, -0.5 the left page. */
  focusX: number;
}

function pose(p: number, single: boolean): Pose {
  const sched = single ? SINGLE_TURNS : TURNS;
  const turns = sched.map((t) => ease(p, t));
  const open = turns[0];
  const settle = smooth(clamp01(p / sched[0][1]));
  if (!single) return { turns, open, settle, focusX: lerp(0.5, 0, open) };
  const pans = SINGLE_PANS.map((t) => ease(p, t));
  // Right page, left after each turn, right again after each pan.
  const focusX = 0.5 - turns[0] + pans[0] - turns[1] + pans[1];
  return { turns, open, settle, focusX };
}

// ---------------------------------------------------------------- matrices (column-major)

type Mat4 = Float32Array;

function mul(a: Mat4, b: Mat4): Mat4 {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      out[c * 4 + r] = s;
    }
  }
  return out;
}

function perspective(fovy: number, aspect: number, near: number, far: number): Mat4 {
  const f = 1 / Math.tan(fovy / 2);
  const nf = 1 / (near - far);
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
}

function translate(x: number, y: number, z: number): Mat4 {
  return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
}

function rotX(a: number): Mat4 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
}

function rotY(a: number): Mat4 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
}

// ---------------------------------------------------------------- page drawings (canvas 2D, 600 x 800 units)

const UW = 600;
const UH = 800;

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function readPalette(hero: HTMLElement): Palette {
  const cs = getComputedStyle(hero);
  const v = (name: string, fallback: string): string => cs.getPropertyValue(name).trim() || fallback;
  const belts = {} as Record<HeroBookBelt, string>;
  let beltKey = '';
  for (const key of ['blanco', 'amarillo', 'verde', 'azul', 'rojo', 'negro'] as const) {
    const probe = document.createElement('span');
    probe.dataset.belt = key;
    probe.hidden = true;
    hero.appendChild(probe);
    const probeStyle = getComputedStyle(probe);
    belts[key] = probeStyle.getPropertyValue('--belt-fill').trim();
    if (key === 'negro') beltKey = probeStyle.getPropertyValue('--belt-key').trim();
    probe.remove();
    if (!belts[key]) throw new Error(`no --belt-fill for ${key}`);
  }
  return {
    paper: belts.blanco,
    // Not --ink: the book can boot while the page is on the black field (a reload further down), and its pages
    // stay paper.
    ink: v('--ink-paper', '#0b1a2b'),
    inkSoft: v('--ink-soft-paper', '#41546b'),
    gold: v('--dan-gold', '#c9a227'),
    beltKey: beltKey || '#cfd6de',
    belts,
    display: v('--font-display', 'sans-serif'),
    body: v('--font-body', 'sans-serif')
  };
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxW) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Largest font size (down to min) at which text fits maxW on one line. */
function fit(ctx: CanvasRenderingContext2D, text: string, weight: number, family: string, size: number, min: number, maxW: number): void {
  let s = size;
  ctx.font = `${weight} ${s}px ${family}`;
  while (s > min && ctx.measureText(text).width > maxW) {
    s -= 2;
    ctx.font = `${weight} ${s}px ${family}`;
  }
}

function paperSheet(ctx: CanvasRenderingContext2D, pal: Palette): void {
  ctx.fillStyle = pal.paper;
  ctx.fillRect(0, 0, UW, UH);
  // The sheet's own edge, so a page reads against the field behind the canvas.
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, UW - 3, UH - 3);
}

function frame(ctx: CanvasRenderingContext2D, r: Rect, color: string, width: number): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.strokeRect(r.x + width / 2, r.y + width / 2, r.w - width, r.h - width);
}

/** Draws one part of the site's belt (beltMarkShape.ts) in the current transform: fills, cloth detail, outline. */
function markPart(ctx: CanvasRenderingContext2D, part: MarkPart, fill: string, detail: string, pal: Palette, s: number): void {
  ctx.fillStyle = fill;
  ctx.fill(new Path2D(part.fill));
  ctx.fillStyle = mix(fill, pal.ink, 0.18);
  ctx.fill(new Path2D(part.shade));
  ctx.strokeStyle = detail;
  ctx.lineCap = 'round';
  for (const d of part.details) {
    const st = DETAIL_STROKE[d.kind];
    ctx.lineWidth = st.width;
    ctx.setLineDash(st.dash ?? []);
    ctx.stroke(new Path2D(d.d));
  }
  ctx.setLineDash([]);
  ctx.lineCap = 'butt';
  ctx.strokeStyle = pal.ink;
  // Keep the outline about 2.5 page units thick whatever the scale, like the ink frames.
  ctx.lineWidth = Math.max(1.5, 2.5 / s);
  ctx.stroke(new Path2D(part.outline));
  if (part.key && detail !== pal.ink) {
    ctx.strokeStyle = detail;
    ctx.lineWidth = 1;
    ctx.stroke(new Path2D(part.key));
  }
}

/** A belt across the panel: the band runs edge to edge, the knot and tails of the site's belt sit at knotX. */
function belt(ctx: CanvasRenderingContext2D, r: Rect, key: HeroBookBelt, pal: Palette, cy: number, knotX: number, woven = false): void {
  const fill = pal.belts[key];
  const detail = key === 'negro' ? pal.beltKey : pal.ink;
  const bandH = Math.max(16, r.h * 0.055);
  const s = bandH / 14;
  ctx.save();
  ctx.beginPath();
  ctx.rect(r.x + 5, r.y + 5, r.w - 10, r.h - 10);
  ctx.clip();
  // Band: stretch the 120-wide band of the drawing across the whole panel, keeping its height.
  ctx.save();
  ctx.translate(r.x, cy - MARK_KNOT.y * s);
  ctx.scale(r.w / MARK_W, s);
  const band: MarkPart = { ...MARK_BAND, shade: '', details: MARK_BAND.details.filter((d) => d.kind === 'stitch') };
  markPart(ctx, band, fill, detail, pal, s);
  ctx.restore();
  if (woven) {
    // Short slanted strokes along the lower half of the band.
    ctx.strokeStyle = detail;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = r.x; x < r.x + r.w; x += 7) {
      ctx.moveTo(x, cy + bandH * 0.36);
      ctx.lineTo(x + 5, cy + bandH * 0.1);
    }
    ctx.stroke();
  }
  ctx.translate(knotX - MARK_KNOT.x * s, cy - MARK_KNOT.y * s);
  ctx.scale(s, s);
  markPart(ctx, MARK_TAILS, fill, detail, pal, s);
  markPart(ctx, { ...MARK_BAND, fill: '', outline: '', details: MARK_BAND.details.filter((d) => d.kind === 'fold') }, fill, detail, pal, s);
  markPart(ctx, MARK_KNOT_PART, fill, detail, pal, s);
  if (woven) {
    hatch(ctx, MARK_TAILS.shade, detail, s);
    hatch(ctx, MARK_KNOT_PART.shade, detail, s);
  }
  ctx.restore();
}

/** Mixes two #rrggbb colours (t = share of b), like the second tone's color-mix in BeltMark. */
function mix(a: string, b: string, t: number): string {
  const pa = hexRgb(a);
  const pb = hexRgb(b);
  if (!pa || !pb) return a;
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

function hexRgb(hex: string): [number, number, number] | null {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Fine diagonal hairlines inside one shape of the belt drawing (in the drawing's own units). */
function hatch(ctx: CanvasRenderingContext2D, shape: string, color: string, s: number): void {
  ctx.save();
  ctx.clip(new Path2D(shape));
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.9 / s;
  ctx.beginPath();
  for (let x = -MARK_W; x < MARK_W; x += 4.5 / s) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x + MARK_W, MARK_W);
  }
  ctx.stroke();
  ctx.restore();
}

/** A narration box: paper with a fine double edge and a hard ink shadow, so no speed line crosses the words. */
function caption(ctx: CanvasRenderingContext2D, r: Rect, pal: Palette): void {
  ctx.fillStyle = pal.ink;
  ctx.fillRect(r.x + 6, r.y + 6, r.w, r.h);
  ctx.fillStyle = pal.paper;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  frame(ctx, r, pal.ink, 3);
  frame(ctx, { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 }, pal.ink, 1);
}

/** A tapered ink stroke: a point at (x, y), `half` wide on each side at (ex, ey). */
function wedge(ctx: CanvasRenderingContext2D, x: number, y: number, ex: number, ey: number, half: number): void {
  const d = Math.hypot(ex - x, ey - y) || 1;
  const nx = ((y - ey) / d) * half;
  const ny = ((ex - x) / d) * half;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(ex + nx, ey + ny);
  ctx.lineTo(ex - nx, ey - ny);
  ctx.fill();
}

/** The belt's own manga gesture, behind everything else on its panel. */
function effect(ctx: CanvasRenderingContext2D, r: Rect, kind: BeltEffect, pal: Palette, cx: number, cy: number): void {
  const reach = Math.hypot(r.w, r.h);
  const radial = (count: number, inner: number, weight: number, x = cx, y = cy): void => {
    for (const ray of impactRays(count, inner, reach)) {
      const cos = Math.cos(ray.angle);
      const sin = Math.sin(ray.angle);
      wedge(ctx, x + cos * ray.start, y + sin * ray.start, x + cos * reach, y + sin * reach, ray.half * weight);
    }
  };
  ctx.save();
  ctx.beginPath();
  ctx.rect(r.x, r.y, r.w, r.h);
  ctx.clip();
  ctx.fillStyle = pal.ink;
  if (kind === 'burst') radial(190, r.w * 0.27, 1);
  else if (kind === 'dawn') radial(72, r.w * 0.2, 0.7);
  // Concentration lines closing in from the whole frame.
  else if (kind === 'focus') radial(170, r.w * 0.36, 1.8, r.x + r.w / 2, r.y + r.h / 2);
  else if (kind === 'soil') {
    // Screentone rising from the ground.
    const step = 9;
    for (let row = 0, y = r.y + r.h; y > r.y + r.h * 0.45; row++, y -= step) {
      const size = ((y - r.y) / r.h - 0.45) * 6.5;
      for (let x = r.x + (row % 2 ? step : step / 2); x < r.x + r.w; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, Math.min(step * 0.4, size), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (kind === 'sprout') {
    for (const l of streaks(64)) {
      const x = r.x + l.at * r.w;
      wedge(ctx, x, r.y + r.h * (1 - l.length), x, r.y + r.h, l.half);
    }
  } else {
    streaks(46).forEach((l, i) => {
      const y = r.y + l.at * r.h;
      const fromLeft = i % 3 !== 0;
      const edge = fromLeft ? r.x : r.x + r.w;
      wedge(ctx, edge + (fromLeft ? 1 : -1) * l.length * r.w, y, edge, y, l.half);
    });
  }
  ctx.restore();
}

/** One belt stage as a manga panel: its effect, the belt, and two narration boxes (grade and belt; role and years).
 *  A tall panel may also shout a sound effect. */
function panel(ctx: CanvasRenderingContext2D, r: Rect, page: HeroBookPage, pal: Palette, sfx?: string): void {
  const tall = r.h > 500;
  const inset = tall ? 20 : 16;
  const pad = tall ? 22 : 18;
  const cx = r.x + r.w * 0.7;
  const cy = r.y + r.h * (tall ? 0.5 : 0.45);
  ctx.fillStyle = pal.paper;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  effect(ctx, r, BELT_EFFECT[page.key], pal, cx, cy);
  belt(ctx, r, page.key, pal, cy, cx, true);
  ctx.textBaseline = 'alphabetic';

  // Grade and belt, top left. The box is as wide as its words.
  const nameSize = tall ? 34 : 27;
  fit(ctx, page.belt, 800, pal.display, nameSize, 20, r.w - inset * 2 - pad * 2);
  const nameFont = ctx.font;
  const headW = ctx.measureText(page.belt).width + pad * 2;
  const head: Rect = { x: r.x + inset, y: r.y + inset, w: headW, h: tall ? 96 : 78 };
  caption(ctx, head, pal);
  ctx.fillStyle = pal.ink;
  ctx.font = `700 ${tall ? 21 : 18}px ${pal.body}`;
  ctx.fillText(page.gup, head.x + pad, head.y + (tall ? 35 : 29));
  ctx.font = nameFont;
  ctx.fillText(page.belt, head.x + pad, head.y + head.h - (tall ? 21 : 17));

  if (sfx) {
    // Ink fill, a paper rim and an outer ink rim.
    ctx.save();
    ctx.translate(r.x + 36, r.y + r.h * 0.34);
    ctx.rotate(-0.12);
    fit(ctx, sfx, 900, pal.display, 132, 80, r.w * 0.78);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = pal.ink;
    ctx.fillStyle = pal.ink;
    ctx.lineWidth = 22;
    ctx.strokeText(sfx, 5, 6);
    ctx.strokeStyle = pal.paper;
    ctx.lineWidth = 14;
    ctx.strokeText(sfx, 0, 0);
    ctx.fillText(sfx, 0, 0);
    ctx.restore();
  }

  // Role and years, bottom: the page's summary, readable while it turns.
  const titleSize = tall ? 30 : 23;
  const lead = tall ? 36 : 28;
  const maxText = r.w - inset * 2 - pad * 2 - 6;
  ctx.font = `700 ${titleSize}px ${pal.body}`;
  const titleLines = wrap(ctx, page.title, maxText);
  const titleW = Math.max(...titleLines.map((line) => ctx.measureText(line).width));
  fit(ctx, page.years, 800, pal.display, tall ? 72 : 48, tall ? 44 : 32, maxText);
  const yearsFont = ctx.font;
  const boxW = Math.max(titleW, ctx.measureText(page.years).width) + pad * 2;
  const boxH = (tall ? 120 : 84) + titleLines.length * lead;
  const box: Rect = { x: r.x + inset, y: r.y + r.h - inset - 4 - boxH, w: boxW, h: boxH };
  caption(ctx, box, pal);
  ctx.fillStyle = pal.ink;
  ctx.font = `700 ${titleSize}px ${pal.body}`;
  titleLines.forEach((line, i) => ctx.fillText(line, box.x + pad, box.y + (tall ? 46 : 36) + i * lead));
  ctx.font = yearsFont;
  ctx.fillText(page.years, box.x + pad, box.y + box.h - (tall ? 24 : 18));

  frame(ctx, r, pal.ink, 7);
  frame(ctx, { x: r.x + 11, y: r.y + 11, w: r.w - 22, h: r.h - 22 }, page.key === 'negro' ? pal.gold : pal.ink, page.key === 'negro' ? 3 : 1.5);
}

function grayPortrait(img: ImageBitmap, w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('no 2D context for the portrait');
  // Crop 3% each side (the source has transparent corners), then cover-fit the target.
  const sw = img.width * 0.94;
  const sh = img.height * 0.94;
  const scale = Math.max(c.width / sw, c.height / sh);
  const dw = sw * scale;
  const dh = sh * scale;
  ctx.drawImage(img, img.width * 0.03, img.height * 0.03, sw, sh, (c.width - dw) / 2, (c.height - dh) * 0.3, dw, dh);
  const px = ctx.getImageData(0, 0, c.width, c.height);
  const d = px.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    const v = Math.min(255, Math.max(0, ((lum - 128) * 1.18 + 128) * 1.02));
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  ctx.putImageData(px, 0, 0);
  return c;
}

type Painter = (ctx: CanvasRenderingContext2D) => void;

/** Manga screentone: ink dots that grow towards the lower right corner of the panel. */
function screentone(ctx: CanvasRenderingContext2D, r: Rect, ink: string): void {
  const step = 11;
  ctx.fillStyle = ink;
  for (let row = 0, y = r.y + step / 2; y < r.y + r.h; row++, y += step) {
    for (let x = r.x + (row % 2 ? step : step / 2); x < r.x + r.w; x += step) {
      const reach = (x - r.x) / r.w + (y - r.y) / r.h - 1.25;
      if (reach <= 0) continue;
      ctx.beginPath();
      ctx.arc(x, y, Math.min(step * 0.42, reach * 6), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function painters(data: HeroBookData, pal: Palette, portrait: ImageBitmap, scale: number): Painter[] {
  const [blanco, amarillo, verde, azul, rojo, negro] = data.pages;
  const top: Rect = { x: 32, y: 32, w: UW - 64, h: (UH - 64 - 22) / 2 };
  const bottom: Rect = { ...top, y: top.y + top.h + 22 };
  const tall: Rect = { x: 32, y: 32, w: UW - 64, h: UH - 64 };

  // The cover is art only: the name and role are already set in type beside it.
  const coverFront: Painter = (ctx) => {
    paperSheet(ctx, pal);
    frame(ctx, { x: 22, y: 22, w: UW - 44, h: UH - 44 }, pal.ink, 6);
    const photo: Rect = { x: 46, y: 46, w: UW - 92, h: UH - 148 };
    ctx.drawImage(grayPortrait(portrait, photo.w * scale, photo.h * scale), photo.x, photo.y, photo.w, photo.h);
    screentone(ctx, photo, pal.ink);
    frame(ctx, photo, pal.ink, 4);
    // One block per belt along the foot, the volume's spine colours.
    const seg = photo.w / data.pages.length;
    data.pages.forEach((p, i) => {
      ctx.fillStyle = pal.belts[p.key];
      ctx.fillRect(photo.x + i * seg, UH - 76, seg, 30);
    });
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(photo.x, UH - 76, photo.w, 30);
  };

  const twoPanels =
    (a: HeroBookPage, b: HeroBookPage): Painter =>
    (ctx) => {
      paperSheet(ctx, pal);
      panel(ctx, top, a, pal);
      panel(ctx, bottom, b, pal);
    };

  const redPage: Painter = (ctx) => {
    paperSheet(ctx, pal);
    panel(ctx, tall, rojo, pal, data.sfx);
  };

  const blackPage: Painter = (ctx) => {
    paperSheet(ctx, pal);
    panel(ctx, tall, negro, pal);
  };

  // Order: leaf 0 front/back, leaf 1 front/back, then the page they turn onto.
  return [coverFront, twoPanels(blanco, amarillo), twoPanels(verde, azul), redPage, blackPage];
}

// ---------------------------------------------------------------- WebGL

const VERT = `
attribute vec3 aPos;
attribute vec2 aUv;
uniform mat4 uMvp;
varying vec2 vUv;
void main() {
  vUv = aUv;
  gl_Position = uMvp * vec4(aPos, 1.0);
}`;

// Flat drawings with just enough depth: a soft shadow into the spine, and a leaf darkens while it is lifted.
// The back is mirrored so it reads left to right once turned.
const FRAG = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uFront;
uniform sampler2D uBack;
uniform float uLift;
void main() {
  vec4 page = gl_FrontFacing ? texture2D(uFront, vUv) : texture2D(uBack, vec2(1.0 - vUv.x, vUv.y));
  float spine = mix(0.8, 1.0, smoothstep(0.0, 0.2, vUv.x));
  gl_FragColor = vec4(page.rgb * spine * (1.0 - 0.14 * uLift), page.a);
}`;

function compile(gl: GL, type: number, src: string): WebGLShader {
  const sh = gl.createShader(type);
  if (!sh) throw new Error('createShader failed');
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(`shader: ${gl.getShaderInfoLog(sh) ?? 'unknown error'}`);
  return sh;
}

function program(gl: GL): WebGLProgram {
  const p = gl.createProgram();
  if (!p) throw new Error('createProgram failed');
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`link: ${gl.getProgramInfoLog(p) ?? 'unknown error'}`);
  return p;
}

/** Positions of one leaf turned by f (0 flat on the right, 1 flat on the left), its spine at height z0. */
function leafPositions(out: Float32Array, f: number, z0: number): void {
  const theta = f * Math.PI;
  const bend = Math.sin(f * Math.PI) * CURL;
  const ds = 1 / COLS;
  for (let j = 0; j <= ROWS; j++) {
    const yn = j / ROWS;
    const y = PAGE_H / 2 - yn * PAGE_H;
    // The lower corner leads, as when a page is turned by its corner.
    const skew = 1 + 0.35 * (yn - 0.5) * 2;
    let x = 0;
    let z = z0;
    let o = j * (COLS + 1) * 3;
    out[o] = x;
    out[o + 1] = y;
    out[o + 2] = z;
    for (let i = 0; i < COLS; i++) {
      const t = (i + 0.5) / COLS;
      const a = Math.min(Math.PI, Math.max(0, theta + bend * t * skew));
      x += ds * Math.cos(a);
      z += ds * Math.sin(a);
      o += 3;
      out[o] = x;
      out[o + 1] = y;
      out[o + 2] = z;
    }
  }
}

function gridBuffers(): { uv: Float32Array; index: Uint16Array } {
  const uv = new Float32Array((COLS + 1) * (ROWS + 1) * 2);
  for (let j = 0; j <= ROWS; j++) {
    for (let i = 0; i <= COLS; i++) {
      const o = (j * (COLS + 1) + i) * 2;
      uv[o] = i / COLS;
      uv[o + 1] = j / ROWS;
    }
  }
  const index = new Uint16Array(COLS * ROWS * 6);
  let k = 0;
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      const a = j * (COLS + 1) + i;
      const b = a + 1;
      const c = a + COLS + 1;
      const d = c + 1;
      // Counter-clockwise seen from +z while the leaf lies on the right: that side is the front.
      index.set([a, c, b, b, c, d], k);
      k += 6;
    }
  }
  return { uv, index };
}

async function loadedImage(img: HTMLImageElement): Promise<HTMLImageElement> {
  if (!img.complete || img.naturalWidth === 0) {
    await new Promise<void>((resolve, reject) => {
      img.addEventListener('load', () => resolve(), { once: true });
      img.addEventListener('error', () => reject(new Error('portrait failed to load')), { once: true });
    });
  }
  await img.decode().catch(() => undefined);
  return img;
}

export async function createHeroBook({ hero, canvas, gl, data }: Options): Promise<void> {
  const root = document.documentElement;
  const host = canvas.parentElement;
  const img = hero.querySelector<HTMLImageElement>('.hero__media img');
  if (!host || !img) throw new Error('hero book: missing host or portrait');

  const base = readPalette(hero);
  const pal: Palette = { ...base, ink: INK_BLACK };
  await Promise.all([
    document.fonts.load(`800 48px ${pal.display}`),
    document.fonts.load(`700 24px ${pal.body}`),
    document.fonts.load(`400 24px ${pal.body}`)
  ]).catch(() => undefined);
  // A srcset image reports a density-corrected natural size, while drawImage crops real pixels: decode to a bitmap.
  const portrait = await createImageBitmap(await loadedImage(img));

  // Textures: one scratch canvas, drawn and uploaded page by page, sized to the page on screen (one page fills
  // most of a phone's width) in device pixels, between 600 and 1024.
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const texW = Math.round(Math.min(1024, Math.max(600, Math.min(window.innerWidth, 900) * dpr * 0.9)));
  const texH = Math.round((texW * UH) / UW);
  const scale = texW / UW;
  const scratch = document.createElement('canvas');
  scratch.width = texW;
  scratch.height = texH;
  const ctx = scratch.getContext('2d');
  if (!ctx) throw new Error('hero book: no 2D context');

  const isGL2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
  // One page per task: each page is tens of milliseconds of canvas work and a phone paints five in a row. Yielding
  // between them keeps the screen responsive while the book loads; nothing shows until the first frame is drawn.
  const textures: WebGLTexture[] = [];
  for (const paint of painters(data, pal, portrait, scale)) {
    await nextTask();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, UW, UH);
    paint(ctx);
    const tex = gl.createTexture();
    if (!tex) throw new Error('createTexture failed');
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scratch);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (isGL2) {
      // WebGL 2 mips any size; small, far pages stay legible instead of shimmering.
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    } else {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    }
    textures.push(tex);
  }

  const prog = program(gl);
  gl.useProgram(prog);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  const aUv = gl.getAttribLocation(prog, 'aUv');
  const uMvp = gl.getUniformLocation(prog, 'uMvp');
  gl.uniform1i(gl.getUniformLocation(prog, 'uFront'), 0);
  gl.uniform1i(gl.getUniformLocation(prog, 'uBack'), 1);
  const uLift = gl.getUniformLocation(prog, 'uLift');

  const { uv, index } = gridBuffers();
  const uvBuf = gl.createBuffer();
  const idxBuf = gl.createBuffer();
  const posBuf = gl.createBuffer();
  if (!uvBuf || !idxBuf || !posBuf) throw new Error('createBuffer failed');
  gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
  gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(aUv);
  gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  const positions = new Float32Array((COLS + 1) * (ROWS + 1) * 3);
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
  gl.bufferData(gl.ARRAY_BUFFER, positions.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

  gl.enable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  gl.clearColor(0, 0, 0, 0);

  const drawLeaf = (f: number, z0: number, front: WebGLTexture, back: WebGLTexture): void => {
    leafPositions(positions, f, z0);
    gl.uniform1f(uLift, Math.sin(f * Math.PI));
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, positions);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, front);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, back);
    gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
  };

  // Below 62rem the copy scrolls away and the book pins on its own, full screen, inside the figure
  // (HeroJoonbi.astro): the scroll run is the figure's, and an upright screen reads one page at a time.
  // Above, the whole hero pins and the spread sits beside the copy.
  const figure = host.parentElement;
  const stacked = matchMedia('(max-width: 61.999rem)');

  const render = (p: number): void => {
    const w = canvas.width;
    const h = canvas.height;
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    // Frame the closed book, then the open spread, whichever fits the canvas; one page at a time when upright.
    const aspect = w / Math.max(1, h);
    const single = stacked.matches && aspect < 1;
    const { turns, open, settle, focusX } = pose(p, single);
    const contentW = (single ? 1 : lerp(1, 2, open)) * 1.12;
    const contentH = PAGE_H * 1.18;
    const visibleH = Math.max(contentH, contentW / aspect);
    const dist = visibleH / (2 * Math.tan(FOV / 2));
    const view = mul(
      mul(mul(translate(0, 0, -dist), rotX(lerp(-0.36, -0.2, settle))), rotY(lerp(0.42, 0, settle))),
      translate(-focusX, 0, 0)
    );
    gl.uniformMatrix4fv(uMvp, false, mul(perspective(FOV, aspect, 0.05, 50), view));

    const lastPage = textures[TURNS.length * 2];
    drawLeaf(0, 0, lastPage, lastPage);
    const n = turns.length;
    for (let k = n - 1; k >= 0; k--) {
      const zRight = (n - k) * STACK_GAP;
      const zLeft = (k + 1) * STACK_GAP;
      drawLeaf(turns[k], lerp(zRight, zLeft, turns[k]), textures[k * 2], textures[k * 2 + 1]);
    }
  };

  // Scroll progress through the pinned hero, eased toward the target so the turn follows the wheel softly.
  let target = 0;
  let current = -1;
  let rafId = 0;
  let lastNow = 0;
  let visible = true;
  let alive = true;

  // Desktop shows the book in place of the portrait from the first frame. Stacked, the portrait is the first screen:
  // the book takes over once it has scrolled up to the top quarter of the viewport.
  let ready = false;
  const reveal = (): void => {
    if (!ready || !alive) return;
    const arrived = !stacked.matches || !figure || figure.getBoundingClientRect().top <= window.innerHeight * 0.25;
    root.classList.toggle('hero-book-on', arrived);
  };

  const measure = (): void => {
    reveal();
    const track = stacked.matches && figure ? figure : hero;
    const r = track.getBoundingClientRect();
    const run = r.height - window.innerHeight;
    target = run > 0 ? clamp01(-r.top / run) : 0;
  };

  const tick = (now: number): void => {
    rafId = 0;
    if (!alive) return;
    const dt = lastNow ? Math.min(64, now - lastNow) : 16.7;
    lastNow = now;
    current = current < 0 ? target : follow(current, target, dt, stacked.matches ? FOLLOW_TOUCH : FOLLOW_DESKTOP);
    render(current);
    if (current !== target) rafId = requestAnimationFrame(tick);
    else lastNow = 0;
  };

  const kick = (): void => {
    if (!alive || !visible || rafId) return;
    rafId = requestAnimationFrame(tick);
  };

  const resize = (): void => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(host.clientWidth * dpr));
    const h = Math.max(1, Math.round(host.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    if (current >= 0) render(current);
  };

  const onScroll = (): void => {
    measure();
    kick();
  };

  new ResizeObserver(() => {
    resize();
    measure();
    kick();
  }).observe(host);
  new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
    if (visible) onScroll();
  }).observe(hero);
  window.addEventListener('scroll', onScroll, { passive: true });

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    alive = false;
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('scroll', onScroll);
    // Keep the pin (no jump mid-scroll) and give the portrait back.
    root.classList.remove('hero-book-on');
    console.error('[hero-book] WebGL context lost, showing the portrait');
  });

  resize();
  measure();
  current = target;
  render(current);
  const err = gl.getError();
  if (err !== gl.NO_ERROR) throw new Error(`hero book: WebGL error ${err}`);
  ready = true;
  reveal();
}

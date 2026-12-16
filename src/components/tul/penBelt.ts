/**
 * The black belt of the close, inked with a G-pen, computed once at build time (seeded, so every build draws
 * the same picture). Each contour is a filled brush outline whose centre wobbles a little (the hand) and whose
 * width swells and tapers (the pressure); it comes in three variants of the same line so the drawing can "boil"
 * while it is inked, as hand-drawn animation does. Delays are in milliseconds from the moment the closing
 * panel enters the screen, in the order an inker would work: the turn, the band, the knot, the tails; then the
 * solid black, the hatching, the stitching and the highlights. The geometry lives in a 200 x 140 box.
 */

type Point = [number, number];

export interface PenStroke {
  /** The centre line, drawn as a wide stroke inside a mask to reveal the contour in the hand's direction. */
  centre: string;
  maskWidth: number;
  delay: number;
  duration: number;
  /** The same contour three times, a hair apart: the boil. */
  variants: [string, string, string];
}

export interface PenMark {
  d: string;
  /** hi: highlight and hatching, st: stitching, line: ink (frayed threads). */
  tone: 'hi' | 'st' | 'line';
  delay: number;
}

export interface PenScribble {
  id: 'band' | 'tails';
  centre: string;
  delay: number;
  duration: number;
}

export interface PenBelt {
  strokes: PenStroke[];
  fills: { band: string; knot: string; tails: string; gold: string };
  scribbles: PenScribble[];
  marks: PenMark[];
}

const rng = (seed: number): (() => number) => {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

const quadSeg = (p0: Point, p1: Point, p2: Point, t0: number, t1: number, n: number): Point[] =>
  Array.from({ length: n }, (_, i) => {
    const t = t0 + (t1 - t0) * (n === 1 ? 0 : i / (n - 1));
    const u = 1 - t;
    return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
  });
const quad = (p0: Point, p1: Point, p2: Point, n: number): Point[] => quadSeg(p0, p1, p2, 0, 1, n);
const seg = (a: Point, b: Point, n: number): Point[] => quad(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b, n);
const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number): Point[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((a0 + (a1 - a0) * (i / (n - 1))) * Math.PI) / 180;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
const lerp = (p: Point, q: Point, k: number): Point => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
const f = (v: number): string => v.toFixed(1);
const poly = (pts: Point[]): string => 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L');

/** A G-pen stroke along a centre line: a closed outline, thin at both ends and full in the middle. */
const brush = (c: Point[], w: number, seed: number, jitter = 0.5): string => {
  const r = rng(seed);
  const n = c.length;
  const P = c.map((p): Point => [p[0] + (r() - 0.5) * jitter, p[1] + (r() - 0.5) * jitter]);
  const L: Point[] = [];
  const R: Point[] = [];
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)];
    const b = P[Math.min(n - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    const t = i / (n - 1);
    const hw = (w * (0.1 + 0.9 * Math.pow(Math.sin(Math.PI * t), 0.45)) * (0.85 + 0.3 * r())) / 2;
    L.push([P[i][0] + nx * hw, P[i][1] + ny * hw]);
    R.push([P[i][0] - nx * hw, P[i][1] - ny * hw]);
  }
  return poly(L.concat(R.reverse())) + 'Z';
};

// The band bows up a little at the waist; the knot sits on it.
const T0: Point = [4, 62];
const T1: Point = [100, 50];
const T2: Point = [196, 62];
const B0: Point = [4, 86];
const B1: Point = [100, 74];
const B2: Point = [196, 86];
const at = (p0: Point, p1: Point, p2: Point, t: number): Point => quadSeg(p0, p1, p2, t, t, 1)[0];
const band = (t: number, k: number): Point => lerp(at(T0, T1, T2, t), at(B0, B1, B2, t), k);

const KNOT_L: [Point, Point, Point] = [[86, 51], [82, 69], [87, 88]];
const KNOT_R: [Point, Point, Point] = [[114, 51], [118, 69], [113, 88]];
const TAIL_LO: [Point, Point, Point] = [[90, 87], [80, 105], [62, 130]];
const TAIL_LI: [Point, Point, Point] = [[103, 89], [93, 109], [80, 135]];
const TAIL_RO: [Point, Point, Point] = [[110, 87], [122, 105], [142, 128]];
const TAIL_RI: [Point, Point, Point] = [[97, 90], [110, 111], [126, 134]];

export function penBelt(): PenBelt {
  const contours: { c: Point[]; w: number; d: number; t: number }[] = [
    { c: arc(100, 51, 17, 8, 190, 350, 12), w: 2, d: 700, t: 300 },
    { c: quadSeg(T0, T1, T2, 0, 0.415, 16), w: 2.2, d: 1000, t: 300 },
    { c: quadSeg(T0, T1, T2, 0.585, 1, 16), w: 2.2, d: 1150, t: 300 },
    { c: quadSeg(B0, B1, B2, 0, 0.415, 16), w: 2.4, d: 1080, t: 300 },
    { c: quadSeg(B0, B1, B2, 0.585, 1, 16), w: 2.4, d: 1230, t: 300 },
    { c: seg([4, 62], [4, 86], 6), w: 1.4, d: 1300, t: 120 },
    { c: seg([196, 62], [196, 86], 6), w: 1.4, d: 1330, t: 120 },
    { c: quad(...KNOT_L, 12), w: 2.6, d: 1450, t: 200 },
    { c: quad(...KNOT_R, 12), w: 2.6, d: 1560, t: 200 },
    { c: quad([86, 51], [100, 46], [114, 51], 10), w: 2, d: 1650, t: 150 },
    { c: quad([87, 88], [100, 92], [113, 88], 10), w: 2, d: 1720, t: 150 },
    { c: seg([89, 55], [110, 84], 10), w: 1.8, d: 1800, t: 150 },
    { c: quad([111, 55], [105, 64], [98, 71], 8), w: 1.6, d: 1880, t: 120 },
    { c: quad(...TAIL_LO, 14), w: 2.3, d: 1950, t: 230 },
    { c: quad(...TAIL_LI, 14), w: 2.3, d: 2030, t: 230 },
    { c: quad(...TAIL_RO, 14), w: 2.3, d: 2110, t: 230 },
    { c: quad(...TAIL_RI, 14), w: 2.3, d: 2190, t: 230 },
    { c: seg([62, 130], [80, 135], 6), w: 1.6, d: 2300, t: 90 },
    { c: seg([142, 128], [126, 134], 6), w: 1.6, d: 2360, t: 90 },
  ];
  const strokes = contours.map(
    (s, i): PenStroke => ({
      centre: poly(s.c),
      maskWidth: Number((s.w * 2.4 + 2).toFixed(1)),
      delay: s.d,
      duration: s.t,
      variants: [brush(s.c, s.w, 101 + i * 7), brush(s.c, s.w, 503 + i * 11), brush(s.c, s.w, 907 + i * 13)],
    })
  );

  // Solid black, filled with a scribble after the outlines, as an inker fills a shape.
  const knotPoly = [
    ...quad([86, 51], [100, 46], [114, 51], 8),
    ...quad(...KNOT_R, 8),
    ...quad([113, 88], [100, 92], [87, 88], 8),
    ...quad(KNOT_L[2], KNOT_L[1], KNOT_L[0], 8),
  ];
  const tail = (o: [Point, Point, Point], i: [Point, Point, Point]): string =>
    poly([...quad(...o, 10), ...quad(i[2], i[1], i[0], 10)]) + 'Z';
  const fills = {
    band: poly([...quad(T0, T1, T2, 20), ...quad(B2, B1, B0, 20)]) + 'Z',
    knot: poly(knotPoly) + 'Z',
    tails: tail(TAIL_LO, TAIL_LI) + tail(TAIL_RO, TAIL_RI),
    gold: poly([band(0.835, 0), band(0.86, 0), band(0.86, 1), band(0.835, 1)]) + 'Z',
  };
  const zig = (x0: number, x1: number, y0: number, y1: number, step: number): string => {
    const pts: Point[] = [];
    for (let x = x0, up = true; x <= x1; x += step, up = !up) pts.push([x, up ? y0 : y1]);
    return poly(pts);
  };
  const scribbles: PenScribble[] = [
    { id: 'band', centre: zig(0, 200, 44, 94, 7), delay: 2420, duration: 420 },
    { id: 'tails', centre: zig(54, 150, 84, 140, 7), delay: 2520, duration: 360 },
  ];

  // Small marks that pop in one by one: hatching in the shadows, stitching, highlights, frayed ends.
  const marks: PenMark[] = [];
  const r = rng(4242);
  const mark = (a: Point, b: Point, w: number, tone: PenMark['tone'], delay: number): void => {
    marks.push({ d: brush(seg(a, b, 4), w, Math.floor(r() * 99999) + 1, 0.25), tone, delay });
  };
  let d = 2900;
  for (let x = 118; x <= 136; x += 3) {
    const t = (x - 4) / 192;
    const top = band(t, 0.08);
    const bot = band(t, 0.92);
    mark(top, [bot[0] - 5, bot[1]], 0.7, 'hi', d);
    d += 12;
  }
  const lo = quad(...TAIL_LO, 10);
  const li = quad(...TAIL_LI, 10);
  const ro = quad(...TAIL_RO, 10);
  const ri = quad(...TAIL_RI, 10);
  for (let i = 1; i < 5; i++, d += 12) mark(lerp(lo[i], li[i], 0.1), lerp(lo[i], li[i], 0.9), 0.6, 'hi', d);
  for (let i = 1; i < 4; i++, d += 12) mark(lerp(ro[i], ri[i], 0.1), lerp(ro[i], ri[i], 0.9), 0.6, 'hi', d);
  let sd = 2620;
  for (const k of [0.22, 0.4, 0.6, 0.78]) {
    for (let t = 0.03; t < 0.97; t += 0.024) {
      const px = 4 + 192 * t;
      if ((px > 80 && px < 120) || (t > 0.82 && t < 0.87)) continue;
      mark(band(t, k), band(t + 0.011, k), 0.55, 'st', sd);
      sd += 2;
    }
  }
  for (const k of [0.38, 0.62]) {
    for (let i = 2; i < 9; i++, sd += 3) {
      mark(lerp(lo[i], li[i], k), lerp(lo[i + 1], li[i + 1], k), 0.5, 'st', sd);
      mark(lerp(ro[i], ri[i], k), lerp(ro[i + 1], ri[i + 1], k), 0.5, 'st', sd);
    }
  }
  mark(band(0.06, 0.14), band(0.34, 0.14), 0.9, 'hi', 3050);
  mark(band(0.64, 0.14), band(0.8, 0.14), 0.9, 'hi', 3080);
  mark([93, 56], [95, 78], 0.7, 'hi', 3110);
  const frayL: Point[] = [[62, 130], [66, 131.2], [70, 132.4], [74, 133.6], [78, 134.6]];
  frayL.forEach((p, i) => mark(p, [p[0] - 2.5 + r(), p[1] + 3 + r()], 0.6, 'line', 2400 + i * 15));
  const frayR: Point[] = [[142, 128], [138, 129.6], [134, 131], [130, 132.4], [126.5, 133.6]];
  frayR.forEach((p, i) => mark(p, [p[0] + 2.5 - r(), p[1] + 3 + r()], 0.6, 'line', 2460 + i * 15));

  return { strokes, fills, scribbles, marks };
}

/**
 * Concentration lines (shuchu-sen) for a 354 x 136 panel: ink wedges from beyond the frame toward the belt,
 * thick at the edge and pointed inside, of uneven length and weight. They burst in as the knot is pulled tight.
 */
export function concentrationLines(): { d: string; delay: number }[] {
  const r = rng(9001);
  const cx = 262;
  const cy = 72;
  return Array.from({ length: 84 }, (_, i) => {
    const a = (i / 84) * Math.PI * 2 + (r() - 0.5) * 0.05;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const irx = 82 + r() * 36;
    const iry = 44 + r() * 14;
    const tip: Point = [cx + ca * irx, cy + sa * iry];
    const base: Point = [cx + ca * 320, cy + sa * 170];
    const wb = (i % 5 === 0 ? 3.2 : 1.1 + r() * 1.4) / 2;
    const bx = -sa * wb;
    const by = ca * wb;
    return {
      d: `M${f(base[0] + bx)} ${f(base[1] + by)}L${f(tip[0])} ${f(tip[1])}L${f(base[0] - bx)} ${f(base[1] - by)}Z`,
      delay: 2420 + (i % 7) * 18,
    };
  });
}

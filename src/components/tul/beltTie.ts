/**
 * Geometry of the belt that ties itself (BeltTying.astro), in a 480 x 380 viewBox. Each loose end is one cubic
 * curve: [x0, y0, c1x, c1y, c2x, c2y, x1, y1]. Five poses, one per principle; the belt bends from one to the
 * next, so nothing pops in or out. Pure: the component renders the last pose, the browser script the others.
 */

export type Curve = readonly number[];

export const VIEW = { w: 480, h: 380 } as const;
export const KNOT = { x: 240, y: 158 } as const;

/** The part around the waist: it never moves. */
export const WAIST = 'M-40 150C80 134 162 168 240 156C322 144 396 170 520 146';

interface Pose {
  a: Curve;
  b: Curve;
}

// `a` starts at the knot's right and `b` at its left, so they cross as they travel.
export const POSES: readonly Pose[] = [
  // Around the waist, both ends hanging loose and wide.
  { a: [226, 156, 170, 176, 126, 222, 62, 318], b: [254, 156, 310, 176, 354, 222, 418, 318] },
  // Crossed: each end over to the other side.
  { a: [196, 150, 262, 150, 276, 236, 348, 312], b: [284, 150, 218, 150, 204, 236, 132, 312] },
  // Wrapped: one end goes under and comes back up.
  { a: [206, 156, 216, 260, 306, 112, 300, 68], b: [280, 154, 214, 164, 176, 246, 124, 314] },
  // Knotted, the ends still short.
  { a: [232, 172, 214, 200, 206, 226, 188, 252], b: [248, 172, 266, 200, 274, 226, 292, 252] },
  // Tightened: the tails fall.
  { a: [226, 176, 214, 232, 170, 268, 122, 328], b: [254, 176, 268, 232, 312, 262, 362, 320] }
];

/** The scroll windows in which the belt moves; between them it holds its pose while a principle is read. */
const MOVES: readonly (readonly [number, number])[] = [
  [0.06, 0.25],
  [0.3, 0.49],
  [0.54, 0.73],
  [0.78, 0.97]
];

const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));
const ease = (t: number): number => t * t * (3 - 2 * t);

/** Scroll progress (0..1) to pose position (0..4). */
export function stageAt(p: number): number {
  return MOVES.reduce((s, [from, to]) => s + ease(clamp01((p - from) / (to - from))), 0);
}

export function strapsAt(s: number): { a: number[]; b: number[] } {
  const i = Math.min(POSES.length - 2, Math.max(0, Math.floor(s)));
  const t = clamp01(s - i);
  const mix = (from: Curve, to: Curve): number[] => from.map((v, k) => v + (to[k] - v) * t);
  return { a: mix(POSES[i].a, POSES[i + 1].a), b: mix(POSES[i].b, POSES[i + 1].b) };
}

/** 0 while there is no knot yet, 1 once it is made: it forms while the wrapped ends shorten. */
export const knotAmount = (s: number): number => ease(clamp01((s - 2.15) / 0.75));

const n = (v: number): string => v.toFixed(1);

export const curveD = (c: Curve): string =>
  `M${n(c[0])} ${n(c[1])}C${n(c[2])} ${n(c[3])} ${n(c[4])} ${n(c[5])} ${n(c[6])} ${n(c[7])}`;

/** The cut end of a strap: its edge, the frayed threads and where the dan bar sits. */
export function tipAt(c: Curve, width: number): { cap: string; fray: string; angle: number; x: number; y: number } {
  const [x, y] = [c[6], c[7]];
  const len = Math.hypot(x - c[4], y - c[5]) || 1;
  const [ux, uy] = [(x - c[4]) / len, (y - c[5]) / len];
  const half = width / 2;
  const at = (side: number, out: number): string => `${n(x - uy * side + ux * out)} ${n(y + ux * side + uy * out)}`;
  let fray = '';
  for (let k = 0; k <= 10; k++) {
    const side = -half + 3 + (k * (width - 6)) / 10;
    fray += `M${at(side, 0)}L${at(side + ((k * 5) % 3) - 1, 7 + ((k * 7) % 9))}`;
  }
  return { cap: `M${at(-half - 2, 0)}L${at(half + 2, 0)}`, fray, angle: (Math.atan2(uy, ux) * 180) / Math.PI, x, y };
}

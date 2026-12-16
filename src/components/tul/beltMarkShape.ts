/**
 * The one belt drawing of the site, in a 120 x 88 box: a band that bleeds off both sides, a square knot centred
 * at (60, 31) and two tails that fall at different angles. Drawn like a manga figure: ink outline, one flat second
 * tone, and line detail for the cloth (stitch rows, folds, hatching, frayed cut ends). No shadows or gradients.
 *
 * It is pure geometry with no colour: BeltMark.astro paints it with the belt tokens (--belt-fill), and the hero
 * book (heroBookScene.ts) draws the same paths on canvas with Path2D. Parts are stacked back to front: tails,
 * band, knot. The knot transition between pages scales each part around the knot, so the knot stays at (60, 31).
 */

export type DetailKind = 'stitch' | 'fold' | 'hatch';

export interface MarkDetail {
  kind: DetailKind;
  d: string;
}

export interface MarkPart {
  /** Whole silhouette, filled with the belt colour. */
  fill: string;
  /** Second tone: the belt colour mixed with ink. */
  shade: string;
  /** Cloth detail, drawn over the fills and under the outline. */
  details: MarkDetail[];
  /** Ink outline (drawn in with pathLength 1 on the chapter seal). */
  outline: string;
  /** Inner keyline, light only on the black belt. */
  key?: string;
}

export const MARK_W = 120;
export const MARK_H = 88;
export const MARK_KNOT = { x: 60, y: 31 } as const;

export const MARK_TAILS: MarkPart = {
  fill: 'M51 39C46 50 36 62 23 70L31 81C45 71 55 59 62 41Z M58 41C65 54 76 66 90 75L99 65C87 57 76 48 70 39Z',
  shade: 'M49 43.5H60.5L57 49.5H44.5Z M60 43.5H73.5L79 49.5H63Z',
  details: [
    { kind: 'fold', d: 'M56 45C50 55 40 66 28 75 M64 45C71 55 83 64 93.5 70.5' },
    { kind: 'stitch', d: 'M52 44C47 53 39 62 27 72.5 M68 44C74 52 84 61 95 68' },
    { kind: 'hatch', d: 'M34.5 66.5L38 69 M31.5 69L35 71.5 M83 66L86.5 63.5 M86 68.5L89.5 66' },
    {
      kind: 'fold',
      d: 'M24.2 71.6l-2 1.7 M26.2 74.4l-2 1.7 M28.2 77.2l-2 1.7 M30.2 79.9l-2 1.7 M91.3 73.6l2 1.7 M93.6 71l2 1.7 M95.9 68.5l2 1.7 M98 66.1l2 1.7'
    }
  ],
  outline: 'M51 39C46 50 36 62 23 70L31 81C45 71 55 59 62 41 M58 41C65 54 76 66 90 75L99 65C87 57 76 48 70 39'
};

/** Stripe of another belt near the end of the right tail (ITF "punta"). */
export const MARK_TIP = {
  fill: 'M85.3 55L90.3 58.9L80.1 67.8L74.7 62.9Z',
  outline: 'M85.3 55L74.7 62.9 M90.3 58.9L80.1 67.8'
} as const;

export const MARK_BAND: MarkPart = {
  fill: 'M0 24H120V38H0Z',
  shade: 'M45 24H49V38H45Z M71 24H75V38H71Z',
  details: [
    { kind: 'stitch', d: 'M1 26.7H45 M75 26.7H119 M1 35.3H45 M75 35.3H119' },
    { kind: 'fold', d: 'M38.5 25.4Q41.8 31 38.5 36.6 M42.5 25Q45.4 31 42.5 37 M81.5 25.4Q78.2 31 81.5 36.6 M77.5 25Q74.6 31 77.5 37' }
  ],
  outline: 'M0 24H120 M0 38H120'
};

export const MARK_KNOT_PART: MarkPart = {
  fill: 'M48.5 20.5Q60 17.6 71.5 20.5L72.5 41.5Q60 44.4 47.5 41.5Z',
  shade: 'M60 18.6Q66 18.9 71.5 20.5L72.5 41.5Q66 43.3 60.4 43.6Q61 31 60 18.6Z',
  details: [
    { kind: 'fold', d: 'M53 22.6Q56 31 52.4 40.4 M67.2 22.2Q64.4 31 67.8 40.6 M55.4 31.6Q57.6 30 59.4 31.2' },
    { kind: 'stitch', d: 'M50.6 22.9Q60 20.4 69.6 22.9 M49.8 39.3Q60 41.9 70.6 39.3' },
    { kind: 'hatch', d: 'M62.6 36.2L65.2 33.2 M63.6 39.6L67.2 35.4 M66.2 40.6L69.2 37.2' }
  ],
  outline: 'M48.5 20.5Q60 17.6 71.5 20.5L72.5 41.5Q60 44.4 47.5 41.5Z M60 18.6Q61 31 60.4 43.6',
  key: 'M50.6 22.2Q60 19.7 69.6 22.2L70.4 39.8Q60 42.4 49.6 39.8Z'
};

/** Stroke of each kind of detail, in the 120 x 88 box. Stitches are dashed. */
export const DETAIL_STROKE: Record<DetailKind, { width: number; dash?: [number, number] }> = {
  stitch: { width: 0.7, dash: [1.6, 1.3] },
  fold: { width: 0.85 },
  hatch: { width: 0.6 }
};

/**
 * Extra cloth detail for the large chapter belt only (BeltMark detail="rich"); the hero book never draws it.
 * weave: one 3 x 3 cell of a twill, tiled by a <pattern> over each part. edge: a light line just inside the top edge
 * of the band, broken by the knot. stitches: a second stitch row on each tail. cuts: the diagonal cut at both tail ends.
 */
export const MARK_RICH = {
  weave: 'M0 3L3 0 M-1 1L1 -1 M2 4L4 2',
  edge: 'M1 25.3H45 M75 25.3H119',
  stitches: 'M58.5 44.6C53 55 43 66 30.5 76.5 M62.6 45.2C69 55 80 64.5 92.5 72',
  cuts: 'M25.4 69.6L32.6 79.4 M90.6 73.2L97.4 65.8'
} as const;

let weaveCount = 0;
/** A unique, build-stable id for each rich mark's weave pattern, so several marks on one page never share one. */
export function nextWeaveId(): number {
  weaveCount += 1;
  return weaveCount;
}

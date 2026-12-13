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
  fill: 'M50 32C48.5 48 46 63 41.5 77.5L54 81.5C56 65 58 48 60 32Z M60 32C62.5 48 65.5 62 67.5 76L79 72C75.8 57 73 45 71 32Z',
  shade: 'M48.3 43H58.6L57.6 50H47Z M61.9 43H73.2L74.6 50H63.1Z',
  details: [
    { kind: 'fold', d: 'M55.5 46C54 58 52 68 48.6 79.6 M65.8 46C67.6 57 69.6 65 72.4 74.2' },
    { kind: 'stitch', d: 'M51.7 44C50.2 56 48.2 66 44.6 77.6 M69.4 44C71.2 55 73.4 63.5 76.2 72.6' },
    { kind: 'hatch', d: 'M47.6 61.5L51 57.8 M46.8 65.6L50.2 61.9 M45.8 69.7L49.2 66 M68.4 57.6L71.6 61 M69.2 53.4L72.4 56.8' },
    {
      kind: 'fold',
      d: 'M43.6 78.2L43.1 80.7 M46.6 79.2L46.1 81.7 M49.6 80.2L49.2 82.7 M52.4 81.1L52.1 83.4 M69.6 75.3L70 77.8 M72.6 74.3L73 76.8 M75.6 73.3L76.1 75.8 M78.1 72.6L78.6 74.8'
    }
  ],
  outline: 'M50 32C48.5 48 46 63 41.5 77.5L54 81.5C56 65 58 48 60 32 M60 32C62.5 48 65.5 62 67.5 76L79 72C75.8 57 73 45 71 32'
};

/** Stripe of another belt near the end of the right tail (ITF "punta"). */
export const MARK_TIP = {
  fill: 'M65.6 60H75.4L76.6 66H66.5Z',
  outline: 'M65.6 60H75.4 M66.5 66H76.6'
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

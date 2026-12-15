// Ink and manga effects for the hero book's belt pages.
import type { HeroBookBelt } from './heroBook';

export const INK_BLACK = '#000000';

export interface Ray {
  angle: number;
  /** Distance from the focus where the line's point is. */
  start: number;
  /** Half width at the far end. */
  half: number;
}

/** Stable pseudo-random value in [0, 1): the page is drawn the same on every load. */
function hash(i: number): number {
  const v = Math.sin(i * 12.9898) * 43758.5453;
  return v - Math.floor(v);
}

/** Tapered speed lines around a focus: pointed towards it, wider outwards, none closer than `inner`. */
export function impactRays(count: number, inner: number, reach: number): Ray[] {
  return Array.from({ length: count }, (_, i) => ({
    angle: ((i + (hash(i) - 0.5) * 0.8) / count) * Math.PI * 2,
    start: Math.min(reach - 1, inner * (1 + hash(i + count) * 0.75)),
    half: 0.6 + hash(i + count * 2) ** 3 * 5.4
  }));
}

export type BeltEffect = 'dawn' | 'soil' | 'sprout' | 'flow' | 'burst' | 'focus';

/** One quiet gesture per belt: dawn light, earth, growth, flowing sky, impact, concentration. */
export const BELT_EFFECT: Record<HeroBookBelt, BeltEffect> = {
  blanco: 'dawn',
  amarillo: 'soil',
  verde: 'sprout',
  azul: 'flow',
  rojo: 'burst',
  negro: 'focus'
};

export interface Streak {
  /** Position across the panel, 0 to 1. */
  at: number;
  /** Share of the panel the stroke covers, from its edge. */
  length: number;
  /** Half width at the edge. */
  half: number;
}

/** Straight tapered strokes that start on one edge of a panel. */
export function streaks(count: number): Streak[] {
  return Array.from({ length: count }, (_, i) => ({
    at: (i + hash(i + 7)) / count,
    length: 0.1 + hash(i + count + 7) ** 2 * 0.5,
    half: 0.4 + hash(i + count * 2 + 7) ** 3 * 2.4
  }));
}

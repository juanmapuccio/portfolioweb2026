import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { concentrationLines, penBelt } from '../src/components/tul/penBelt';

const knot = readFileSync(new URL('../src/components/tul/KnotBelt.astro', import.meta.url), 'utf8');
const closedPath = /^M[\d. -]+(L[\d. -]+)+Z/;

describe('the black belt is inked with a G-pen, the same drawing on every build', () => {
  test('the drawing is deterministic', () => {
    expect(penBelt()).toEqual(penBelt());
    expect(concentrationLines()).toEqual(concentrationLines());
  });

  test('19 contours in inking order, each with three boiling variants of the same line', () => {
    const { strokes } = penBelt();
    expect(strokes).toHaveLength(19);
    expect(strokes[0].delay).toBe(700);
    for (const s of strokes) {
      expect(new Set(s.variants).size).toBe(3);
      for (const v of s.variants) expect(v).toMatch(closedPath);
      expect(s.centre.startsWith('M')).toBe(true);
      expect(s.maskWidth).toBeGreaterThan(0);
      expect(s.delay + s.duration).toBeLessThanOrEqual(2450);
    }
  });

  test('solid black filled by scribbles, then hatching, stitching, highlights and frayed ends', () => {
    const { fills, scribbles, marks } = penBelt();
    for (const d of [fills.band, fills.knot, fills.tails, fills.gold]) expect(d).toMatch(closedPath);
    expect(scribbles.map((s) => s.id)).toEqual(['band', 'tails']);
    expect(marks.length).toBeGreaterThan(150);
    expect(new Set(marks.map((m) => m.tone))).toEqual(new Set(['hi', 'st', 'line']));
  });

  test('84 concentration lines burst in as the knot is pulled tight', () => {
    const lines = concentrationLines();
    expect(lines).toHaveLength(84);
    for (const l of lines) {
      expect(l.d).toMatch(/^M[\d. -]+L[\d. -]+L[\d. -]+Z$/);
      expect(l.delay).toBeGreaterThanOrEqual(2420);
      expect(l.delay).toBeLessThanOrEqual(2550);
    }
  });

  test('KnotBelt draws it: masks reveal each contour, three variants boil, the gold first-dan bar', () => {
    expect(knot).toContain("import { penBelt } from './penBelt';");
    expect(knot).toContain('mask={`url(#pb-m-${i})`}');
    for (const cls of ['pb__reveal', 'pb__v0', 'pb__v1', 'pb__v2', 'pb__scribble', 'pb__mark']) expect(knot).toContain(cls);
    expect(knot).toContain('fill="var(--dan-gold)"');
    expect(knot).toContain('aria-hidden="true"');
  });
});

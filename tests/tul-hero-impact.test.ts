import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BELT_EFFECT, INK_BLACK, impactRays, streaks } from '../src/scripts/heroBookImpact';

const scene = readFileSync(join(fileURLToPath(new URL('..', import.meta.url)), 'src/scripts/heroBookScene.ts'), 'utf8');

describe('the hero book impact page', () => {
  test('the whole book is printed in pure black ink', () => {
    expect(INK_BLACK).toBe('#000000');
    expect(scene).toContain('const pal: Palette = { ...base, ink: INK_BLACK };');
  });

  test('every belt page has its own effect', () => {
    expect(new Set(Object.values(BELT_EFFECT)).size).toBe(6);
    expect(BELT_EFFECT.rojo).toBe('burst');
  });

  test('straight strokes are stable, spread across the panel and fine', () => {
    const lines = streaks(40);
    expect(lines).toEqual(streaks(40));
    for (const l of lines) {
      expect(l.at).toBeGreaterThanOrEqual(0);
      expect(l.at).toBeLessThanOrEqual(1);
      expect(l.length).toBeGreaterThan(0);
      expect(l.length).toBeLessThanOrEqual(0.6);
      expect(l.half).toBeLessThanOrEqual(3);
    }
  });

  test('speed lines are many, fine, varied, stable, and leave the knot clear', () => {
    const rays = impactRays(180, 170, 900);
    expect(rays).toHaveLength(180);
    expect(rays).toEqual(impactRays(180, 170, 900));
    expect(new Set(rays.map((r) => r.half.toFixed(2))).size).toBeGreaterThan(50);
    for (const r of rays) {
      expect(r.start).toBeGreaterThanOrEqual(170);
      expect(r.start).toBeLessThan(900);
      expect(r.half).toBeGreaterThan(0);
      expect(r.half).toBeLessThanOrEqual(6);
    }
  });
});

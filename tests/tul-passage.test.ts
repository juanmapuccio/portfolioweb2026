import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import {
  FLOOD_FULL,
  FLOOD_START,
  KNOT_UNTIL,
  PASSAGE_SVH,
  SEEP,
  TEXT_OUT,
  seepAt,
  seepPoints,
  seepPolygon
} from '../src/scripts/passage';

// The red-to-black passage. The drawn red belt of the manga tail turns black from the knot while the field is still
// light, the ink then overflows from the knot into the page, and the tail keeps the red belt pinned throughout.

const read = (p: string) => readFileSync(p, 'utf8');
const passage = read('src/components/tul/InkPassage.astro');
const manga = read('src/components/tul/MangaBelts.astro');
const engine = read('src/scripts/tul.ts');
const tokens = read('src/styles/tul/tokens.css');
const styleOf = (src: string) => src.slice(src.indexOf('<style>'));

describe('the timeline of the passage', () => {
  test('the belt is black before the flood starts, and the flood is full before the knot stops being published', () => {
    expect(SEEP.to).toBeLessThanOrEqual(FLOOD_START);
    expect(FLOOD_START).toBeLessThan(FLOOD_FULL);
    expect(KNOT_UNTIL).toBeGreaterThanOrEqual(FLOOD_FULL);
    expect(TEXT_OUT.to).toBeLessThanOrEqual(FLOOD_FULL);
    expect(FLOOD_FULL).toBeLessThan(1);
  });

  test('seepAt is a smooth 0..1 over the seep window', () => {
    expect(seepAt(0)).toBe(0);
    expect(seepAt(SEEP.from)).toBe(0);
    expect(seepAt(SEEP.to)).toBe(1);
    expect(seepAt(1)).toBe(1);
    let prev = 0;
    for (let p = 0; p <= 1.0001; p += 0.01) {
      expect(seepAt(p)).toBeGreaterThanOrEqual(prev - 1e-9);
      prev = seepAt(p);
    }
  });
});

describe('the organic front', () => {
  test('seep points are deterministic, star-shaped around the knot, irregular, with fibres running ahead', () => {
    const a = seepPoints(7, 48);
    expect(seepPoints(7, 48)).toEqual(a);
    expect(a).toHaveLength(48);
    const angles = a.map((q) => Math.atan2(q.s, q.c));
    // Monotonic angle around the centre (no self-crossing polygon).
    const unwrapped = angles.map((x) => (x < angles[0] - 1e-9 ? x + 2 * Math.PI : x));
    for (let i = 1; i < unwrapped.length; i++) expect(unwrapped[i]).toBeGreaterThan(unwrapped[i - 1]);
    const w = a.map((q) => q.w);
    const mean = w.reduce((s, x) => s + x, 0) / w.length;
    const sd = Math.sqrt(w.reduce((s, x) => s + (x - mean) ** 2, 0) / w.length);
    expect(Math.min(...w)).toBeGreaterThanOrEqual(0.8);
    expect(sd).toBeGreaterThan(0.03);
    expect(a.filter((q) => q.f > 0.1).length).toBeGreaterThanOrEqual(3);
    for (const q of a) expect(q.f).toBeGreaterThanOrEqual(0);
  });

  test('the clip polygon collapses to the centre at 0 and is written with calc() on one variable', () => {
    const poly = seepPolygon({ v: '--seep', cx: '50%', cy: '35%', rx: 140, ry: 140, unit: '%', seed: 3, points: 24 });
    expect(poly.startsWith('polygon(')).toBe(true);
    expect(poly.match(/calc\(/g)?.length).toBe(48);
    expect(poly).toContain('var(--seep)');
    expect(poly).not.toMatch(/NaN|Infinity|undefined/);
  });
});

describe('the passage plays while the red belt of the manga tail is held (no seam)', () => {
  test('one length for the passage, shared by the manga tail and the spacer, under one screen', () => {
    expect(tokens).toMatch(new RegExp(`--pass-h: ${PASSAGE_SVH.wide}svh;`));
    expect(tokens).toMatch(new RegExp(`max-width: 47\\.99rem\\) \\{\\s*:root \\{\\s*--pass-h: ${PASSAGE_SVH.narrow}svh;`));
    for (const v of [PASSAGE_SVH.wide, PASSAGE_SVH.narrow]) {
      expect(v).toBeGreaterThanOrEqual(60);
      expect(v).toBeLessThanOrEqual(80);
    }
    expect(manga).toMatch(/\.mb__tail \{[^}]*height: calc\(100svh \+ var\(--pass-h\)\);/);
    expect(manga).toMatch(/\.mb__tail-stage \{\s*position: sticky;\s*top: 0;/);
  });

  test('the flood passage overlaps the tail: same height, pulled up by it, still in flow', () => {
    const css = styleOf(passage);
    expect(passage).toContain("'ink--flood': floods");
    expect(css).toMatch(/:global\(html\.js\) \.ink--flood \{\s*--ink-h: var\(--pass-h\);\s*margin-top: calc\(-1 \* var\(--ink-h\)\);/);
    expect(css).not.toMatch(/\.ink--flood \{[^}]*position:/);
  });

  test('the engine hands the passage progress to the tail and publishes its drawn knot as the origin', () => {
    const pass = engine.slice(engine.indexOf('function initPassages'), engine.indexOf('function initChapters'));
    expect(pass).toContain('[data-manga-tail]');
    expect(pass).toContain("'--pass'");
    expect(pass).toContain("'--ink-ox'");
    expect(pass).toContain("'--ink-oy'");
    expect(pass).toContain("ScrollTrigger.addEventListener('refresh'");
    expect(pass).toMatch(/start: 'top bottom', end: flips \? 'bottom bottom' : 'bottom top'/);
    expect(pass).not.toMatch(/requestAnimationFrame|lenis/i);
  });

  test('the red belt carries a black twin revealed by the seep polygon from the knot, on the shared window', () => {
    expect(manga).toMatch(/seepPolygon\(\{ v: '--seep'/);
    expect(manga).toContain('--seep-a:${SEEP.from};--seep-z:${SEEP.to}');
    expect(manga).toContain('--seep0: clamp(0, calc((var(--pass, 0) - var(--seep-a)) / (var(--seep-z) - var(--seep-a))), 1)');
    expect(manga).toMatch(/\.mb__soak \{[^}]*clip-path: var\(--soak-clip\);/);
  });
});

describe('the flood comes out of the knot', () => {
  const css = styleOf(passage);

  test('its centre is the drawn knot of the manga tail, else the spacer', () => {
    expect(css).toMatch(/--cx: var\(--knot-x, var\(--ink-ox, calc\(100vw \* var\(--knot-fx\)\)\)\)/);
    expect(css).toMatch(/--cy: var\(--knot-y, var\(--ink-oy, 50svh\)\)/);
  });

  test('it starts at FLOOD_START and covers the view at FLOOD_FULL, numbers passed from passage.ts', () => {
    expect(passage).toContain('--flood-a:${FLOOD_START};--flood-z:${FLOOD_FULL}');
    expect(css).toContain('--f: clamp(0, calc((var(--p, 0) - var(--flood-a)) / (var(--flood-z) - var(--flood-a))), 1)');
    expect(css).toContain('opacity: clamp(0, calc((var(--flood-z) - var(--p, 0)) * 1000 + 1), 1)');
    expect(engine).toContain("import { FLOOD_FULL } from './passage';");
  });

  test('the edge is an irregular ink front (seep polygon), not a clean circle, on every width', () => {
    expect(css).toMatch(/clip-path: var\(--flood-clip\)/);
    expect(passage).toMatch(/seepPolygon\(\{[^}]*v: '--g'/);
  });
});

describe('reduced motion and no JS', () => {
  test('nothing is scrubbed: no --pass, no flood, the static gap and colours remain', () => {
    const pass = engine.slice(engine.indexOf('function initPassages'), engine.indexOf('function initChapters'));
    expect(pass).toMatch(/if \(reduced\) return;/);
    const base = styleOf(passage).slice(0, styleOf(passage).indexOf('@media (prefers-reduced-motion: no-preference)'));
    expect(base).toMatch(/\.ink__flood \{\s*display: none;/);
    expect(base).not.toContain('ink--flood');
    const still = styleOf(manga).slice(0, styleOf(manga).indexOf('@media (prefers-reduced-motion: no-preference)'));
    expect(still).toMatch(/\.mb__tail \{\s*display: none;/);
  });
});

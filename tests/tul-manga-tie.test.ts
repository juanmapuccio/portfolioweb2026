import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

const manga = readFileSync('src/components/tul/MangaBelts.astro', 'utf8').replace(/\r\n/g, '\n');
const css = manga.slice(manga.indexOf('<style>'));
const motion = css.slice(css.indexOf('@media (prefers-reduced-motion: no-preference)'));
const still = css.slice(0, css.indexOf('@media (prefers-reduced-motion: no-preference)'));

describe('belt change between manga pages', () => {
  test('tie marks use the rich detail', () => {
    expect(manga).toContain('<span class="mb__tie-from"><BeltMark beltKey={page.key} detail="rich" /></span>');
    expect(manga).toContain('<BeltMark beltKey={pages[i + 1].key} detail="rich" class="mb__tie-to" />');
  });

  test('the next belt seeps in from the knot', () => {
    expect(manga).toContain("seepPolygon({ v: '--tie-seep', cx: '50%', cy: '35.2%'");
    expect(motion).toMatch(/\.mb__tie-to\)? \{[^}]*clip-path: var\(--tie-clip\);/);
  });

  test('the knot never disappears: the old shrink-to-zero rules are gone', () => {
    expect(css).not.toContain('scale(calc(1 - var(--ka)))');
    expect(css).not.toContain('scaleX(calc(1 - var(--ba)))');
    expect(css).not.toContain('scaleY(calc(1 - var(--ta)))');
  });

  test('the seep is complete at the end of the span', () => {
    expect(motion).toContain('--tie-x: clamp(0, var(--p, 1), 1);');
    expect(motion).toContain('--tie-seep: calc(var(--tie-x) * var(--tie-x) * (3 - 2 * var(--tie-x)));');
  });

  test('the knot loosens and tightens back to its size', () => {
    expect(motion).toContain('--tie-bump: calc(4 * var(--tie-x) * (1 - var(--tie-x)));');
    expect(motion).toContain('scale(calc(1 + 0.08 * var(--tie-bump)))');
  });

  test('the tie pins its knot over its own span, only with JS, motion allowed and not lite', () => {
    expect(manga).toContain('<div class="mb__tie" data-tul-scene data-scrub="0.6" aria-hidden="true">');
    expect(still).not.toContain('--tie-seep');
    expect(still).not.toContain('position: sticky');
    for (const rule of ['--tie-seep:', 'position: sticky;', 'clip-path: var(--tie-clip)']) {
      const at = motion.indexOf(rule);
      expect(at).toBeGreaterThan(0);
      const selector = motion.slice(motion.lastIndexOf('}', at) + 1, motion.indexOf('{', motion.lastIndexOf('}', at) + 1));
      expect(selector).toContain(':global(html.js:not(.lite))');
    }
  });

  test('still state is the next belt alone', () => {
    expect(still).toMatch(/\.mb__tie-from \{\s*display: none;\s*\}/);
  });
});

describe('belt change: review fixes', () => {
  test('the knot pins exactly over the scene span, so the whole runway is the change', () => {
    const offset = 'calc(50svh - var(--tie-w) * 0.3667)';
    expect(motion).toContain(`padding-block: ${offset};`);
    expect(motion).toContain(`top: ${offset};`);
    expect(motion).toContain('height: calc(100svh + var(--tie-run));');
    expect(motion).toContain('--tie-x: clamp(0, var(--p, 1), 1);');
  });

  test('at full seep the next belt covers every extremity of the drawing', async () => {
    const { seepPoints } = await import('../src/scripts/passage');
    const m = manga.match(/v: '--tie-seep', cx: '50%', cy: '35\.2%', rx: (\d+), ry: (\d+), unit: '%', seed: (\d+), points: (\d+)/);
    expect(m).not.toBeNull();
    const [rx, ry, seed, n] = m!.slice(1).map(Number);
    const poly = seepPoints(seed, n).map((q) => [50 + q.w * rx * q.c, 35.2 + q.w * ry * q.s]);
    const inside = ([x, y]: number[]) => {
      let hit = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, yi] = poly[i];
        const [xj, yj] = poly[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
      }
      return hit;
    };
    // Tail tips, band ends and knot corners of the 120 x 88 drawing, with 1 unit of margin for the outline.
    const points = [[22, 70], [31, 82], [28, 82], [90, 76], [100, 65], [0, 23], [0, 39], [120, 23], [120, 39], [48, 19.5], [72, 19.5]];
    for (const [x, y] of points) expect(inside([(x / 120) * 100, (y / 88) * 100])).toBe(true);
  });
});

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
    expect(motion).toMatch(/--tie-x: clamp\(0, calc\(\(var\(--p, 1\) - 0\.1\) \/ 0\.8\), 1\);/);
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

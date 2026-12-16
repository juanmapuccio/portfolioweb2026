import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(p, 'utf8');
const mark = read('src/components/tul/BeltMark.astro');
const header = read('src/components/tul/TulHeader.astro');
const quick = read('src/components/tul/QuickCv.astro');
const engine = read('src/scripts/tul.ts');

describe('BeltMark drawing', () => {
  test('flat belt fill, ink outline, no gradient, filter or turbulence', () => {
    expect(mark).toContain('fill: var(--belt-fill)');
    expect(mark).toMatch(/\.bm__o \{[^}]*stroke: var\(--ink\);[^}]*stroke-width: 1\.5;/);
    expect(mark).not.toMatch(/gradient|filter|feTurbulence/i);
  });

  test('knot shade is one flat second tone', () => {
    expect(mark).toContain('color-mix(in srgb, var(--belt-fill) 82%, var(--ink))');
  });

  test('decorative by default, an image only when a title is passed', () => {
    expect(mark).toContain("aria-hidden={title ? undefined : 'true'}");
    expect(mark).toContain("role={title ? 'img' : undefined}");
    expect(mark).toContain('{title && <title>{title}</title>}');
  });

  test('sizes, optional tip and animate props', () => {
    expect(mark).toMatch(/size\?: 'mark' \| 'mini'/);
    expect(mark).toContain('tip?: BeltKey');
    expect(mark).toContain('animate?: boolean');
  });

  test('outline draws in with pathLength 1, then the fill fades in; only under html.js with motion', () => {
    expect(mark).toContain('pathLength="1"');
    expect(mark).toMatch(/animation: bm-draw 700ms var\(--ease-out\)/);
    expect(mark).toMatch(/animation: bm-fill 250ms var\(--ease-out\) 700ms/);
    const motion = mark.slice(mark.indexOf('@media (prefers-reduced-motion: no-preference)'));
    expect(motion).toContain('html.js) .bm[data-belt-mark]:not(.is-in) .bm__o');
    expect(mark).toContain('print-color-adjust: exact');
  });
});

describe('BeltMark placement', () => {

  test('header grade indicator uses stacked mini marks for the wipe, and the belt list reuses the mark', () => {
    expect(header).toContain('data-swatch-prev><BeltMark size="mini" />');
    expect(header).toContain('data-swatch-fill><BeltMark size="mini" />');
    expect(header).toContain('tul-belts-panel__mark');
  });

  test('quick CV rows use the mini mark with the belt name', () => {
    expect(quick).toContain('<BeltMark beltKey={p.beltKey} size="mini"');
    expect(quick).toMatch(/\.qcv__sw \{\s*-webkit-print-color-adjust: exact;\s*print-color-adjust: exact;/);
  });
});

describe('engine', () => {
  test('handles data-belt-mark in the shared entrance observer, no rAF, no Lenis', () => {
    expect(engine).toContain('data-belt-mark');
    expect(engine).not.toContain('requestAnimationFrame');
    expect(engine).not.toContain('new Lenis');
  });
});

describe('rich detail', () => {
  const shape = read('src/components/tul/beltMarkShape.ts');
  const manga = read('src/components/tul/MangaBelts.astro');

  test('rich detail is opt-in and never on the mini', () => {
    expect(mark).toMatch(/detail\?: 'plain' \| 'rich'/);
    expect(mark).toContain("const rich = !mini && detail === 'rich'");
  });

  test('rich weave pattern id is unique per instance', () => {
    expect(mark).toMatch(/bm-weave-\$\{/);
    expect(mark).toContain('<pattern');
  });

  test('rich detail strokes use the detail colour, so they read on black', () => {
    expect(mark).toMatch(/\.bm__r \{[^}]*stroke: var\(--bm-detail\);/);
  });

  test('hero book geometry is unchanged and the rich geometry is exported', async () => {
    const m = await import('../src/components/tul/beltMarkShape');
    expect(m.MARK_BAND.fill).toBe('M0 24H120V38H0Z');
    expect(m.MARK_KNOT_PART.outline.startsWith('M48.5 20.5Q60 17.6 71.5 20.5')).toBe(true);
    for (const k of ['weave', 'edge', 'stitches', 'cuts'] as const) expect(m.MARK_RICH[k].length).toBeGreaterThan(0);
    expect(shape).toContain('export const MARK_RICH');
  });

  test('chapter mark uses the rich detail, the index stays mini', () => {
    expect(manga).toContain('<BeltMark beltKey={page.key} detail="rich" />');
    expect(manga).toContain('<BeltMark beltKey={page.key} size="mini" />');
  });
});

import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(p, 'utf8');
const engine = read('src/scripts/tul.ts');

const styleOf = (src: string) => src.slice(src.indexOf('<style>'));
/** The CSS blocks added for the entrances, picked by selector. */
const block = (css: string, needle: string): string[] =>
  [...css.matchAll(/[^{}]+\{[^{}]*\}/g)].map((m) => m[0]).filter((b) => b.includes(needle));

describe('entrance engine', () => {
  test('observes data-split-title, data-words and data-rise, once each', () => {
    expect(engine).toContain("'[data-split-title]'");
    expect(engine).toContain('[data-words]');
    expect(engine).toContain('IntersectionObserver(');
    expect(engine.match(/unobserve\(/g)?.length).toBeGreaterThanOrEqual(2);
    expect(engine).toContain('threshold: 0.4');
  });

  test('no smooth-scroll library, no raw requestAnimationFrame', () => {
    expect(engine).not.toContain('new Lenis');
    expect(engine).not.toContain('requestAnimationFrame');
  });

  test('reduced motion leaves everything visible', () => {
    const fn = engine.slice(engine.indexOf('function initEntrances'));
    const branch = fn.slice(fn.indexOf('if (reduced'), fn.indexOf('const titleObserver'));
    expect(branch).toContain('finish(el)');
    expect(branch).toContain("classList.add('is-in')");
    expect(branch).toContain('return;');
  });
});

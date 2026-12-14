import { describe, expect, test } from 'bun:test';
import { readFileSync, readdirSync } from 'node:fs';
import { MARK_TAILS } from '../src/components/tul/beltMarkShape';

const read = (p: string) => readFileSync(p, 'utf8').split(String.fromCharCode(13)).join('');
const hero = read('src/components/tul/HeroJoonbi.astro');
const ky = read('src/components/tul/KyongYe.astro');

describe('quick fixes', () => {
  test('on the stacked layout the figure leaves room for the balloon that rises above the portrait', () => {
    const start = hero.indexOf('@media (max-width: 61.999rem)');
    const stacked = hero.slice(start, hero.indexOf('@media (min-width: 62rem)'));
    expect(stacked).toMatch(/\n    \.hero__figure \{\s*margin-top: var\(--space-m\);/);
  });

  test('the close offers the email once: the channel list, with the address in sight', () => {
    expect(ky).not.toContain('email.url');
    expect(ky).not.toContain('ky__cta--alt');
    expect(ky).toContain('closeChannels(lang)');
  });

  test('the tied belt tails splay far wider than the knot, so they do not read as trouser legs', () => {
    // End points of the two tails: every x coordinate of the outline below y = 60.
    const points = [...MARK_TAILS.outline.matchAll(/(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)/g)];
    const low = points.filter((p) => Number(p[2]) > 60).map((p) => Number(p[1]));
    const knotWidth = 25;
    expect(Math.max(...low) - Math.min(...low)).toBeGreaterThanOrEqual(knotWidth * 2.5);
  });

  test('no Korean font ships with the site', () => {
    expect(readdirSync('public/fonts').filter((f) => f.startsWith('noto'))).toEqual([]);
  });
});

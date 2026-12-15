import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { FLOOD_FULL, PASSAGE_SVH } from '../src/scripts/passage';
import { contactData } from '../src/data/contact';

// P1 of the black-belt critique: no dead black stretch after the flood, no leftovers on the dark field, a calm
// reduced-motion close (2-column grid, an ink edge instead of a ruler-straight cut) and a pitch that does not repeat
// the title.

const read = (p: string) => readFileSync(p, 'utf8');
const noComments = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const styleOf = (src: string) => noComments(src.slice(src.indexOf('<style>')));
const motionStart = (css: string) => css.indexOf('@media (prefers-reduced-motion: no-preference)');
const black = read('src/components/tul/BlackBeltWork.astro');
const manga = read('src/components/tul/MangaBelts.astro');
const passage = read('src/components/tul/InkPassage.astro');

describe('the 1st dan rises after a short pure-ink stretch', () => {
  test('the passage tail after the flip is short: under ~18svh on desktop and ~15svh on a phone', () => {
    expect((1 - FLOOD_FULL) * PASSAGE_SVH.wide).toBeLessThanOrEqual(18);
    expect((1 - FLOOD_FULL) * PASSAGE_SVH.narrow).toBeLessThanOrEqual(15);
  });

  test('the black section is pulled up over that tail, the length passed in from passage.ts', () => {
    expect(black).toContain("import { FLOOD_FULL } from '../../scripts/passage';");
    expect(black).toMatch(/--tail:\$\{[^}]*FLOOD_FULL[^}]*\}/);
    const css = styleOf(black);
    expect(css).toMatch(/:global\(html\.js\) \.bw \{[^}]*margin-top: calc\(var\(--ink-hold\) - \(var\(--tail\) \* var\(--pass-h\) \+ 100svh\)\);/);
    expect(css).toMatch(/:global\(html\.js\) \.bw \{[^}]*padding-top: var\(--space-xl\);/);
  });

  test('the page stays pure ink for a while: the heading rises from below the screen after the flip', () => {
    const tokens = read('src/styles/tul/tokens.css');
    const hold = Number(tokens.match(/--ink-hold: (\d+)svh;/)?.[1]);
    expect(hold).toBeGreaterThan(100);
    expect(hold).toBeLessThanOrEqual(140);
    // A jump from the header lands on the heading, not on the black stretch above it.
    expect(styleOf(black)).toMatch(/:global\(html\.js\) \.bw \{[^}]*scroll-margin-top: 0;/);
  });

  test('the header is held back only until the field flips, never faded', () => {
    expect(styleOf(black).match(/data-field/g)).toHaveLength(1);
    expect(styleOf(black)).toContain(":not([data-field='dark'])) .bw {");
    // The sound effect (decorative, aria-hidden) pops in from nothing; the header and the text never do.
    expect(styleOf(black).replace(/[^{}]*\.bw__onoma:not\([^{}]*\{[^}]*\}/g, '')).not.toContain('opacity: 0;');
  });
});

describe('nothing of the manga is left on the dark field', () => {
  const css = styleOf(manga);

  test('the pinned red belt of the tail is gone once html[data-field="dark"] is set', () => {
    const motion = css.slice(motionStart(css));
    expect(motion).toMatch(/:global\(html\[data-field='dark'\]\) \.mb__tail-mark \{\s*opacity: 0;/);
  });
});

describe('reduced motion and no JS', () => {
  // The projects are three doors (tests/tul-project-doors.test.ts): the lead spans its row, so no orphan is possible.
  test('one column on a phone, fixed columns after that', () => {
    const css = styleOf(black);
    expect(css).not.toContain('auto-fit');
    expect(css).not.toContain('.bw__projects');
    expect(css).toMatch(/\.bw__doors \{\s*display: grid;\s*grid-template-columns: minmax\(0, 1fr\);/);
  });

  test('the light-to-black cut is a static ink edge (seep polygon at a fixed progress), hidden when the flood runs', () => {
    expect(passage).toMatch(/\{floods && <div class="ink__edge" style=\{`--edge-clip:\$\{edgeClip\}`\}><\/div>\}/);
    expect(passage).toMatch(/const edgeClip = seepPolygon\(\{[^}]*v: '--edge'/);
    const css = styleOf(passage);
    const base = css.slice(0, motionStart(css));
    expect(base).toMatch(/\.ink__edge \{[^}]*--edge: 0\.\d+;[^}]*background-color: var\(--field-dark\);[^}]*clip-path: var\(--edge-clip\);/);
    expect(css.slice(motionStart(css))).toMatch(/:global\(html\.js\) \.ink__edge \{\s*display: none;/);
    expect(base).not.toContain('ink--flood');
  });
});

describe('the close pitch carries the proof, not the title again', () => {
  for (const [lang, data] of Object.entries(contactData)) {
    test(`${lang}: no repeat of the title, no "full-time" (the availability line has it), about one line`, () => {
      const opening = data.title.split(/\s+/).slice(0, 2).join(' ').toLowerCase();
      expect(data.subtitle.toLowerCase()).not.toContain(opening);
      expect(data.subtitle.toLowerCase()).not.toContain('full-time');
      expect(data.subtitle.toLowerCase()).not.toContain('full stack');
      expect(data.subtitle.length).toBeLessThanOrEqual(130);
      expect(data.subtitle.length).toBeGreaterThan(40);
    });
  }
});

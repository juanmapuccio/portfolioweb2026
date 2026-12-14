import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

// Regressions found by the visual audit of 2026-10-07 (T13f): one assertion per finding.
const read = (p: string) => readFileSync(p, 'utf8').split(String.fromCharCode(13)).join('');
const css = (src: string) => src.slice(src.indexOf('<style'));
const ky = css(read('src/components/tul/KyongYe.astro'));
const header = css(read('src/components/tul/TulHeader.astro'));
const hero = css(read('src/components/tul/HeroJoonbi.astro'));

describe('visual audit fixes (T13f)', () => {
  test('the Kyong-ye panel sizes the belt to the screen, so it never makes the page wider than a phone', () => {
    expect(ky).toMatch(/\.ky__panel :global\(\.ky__belt\) \{[^}]*width: min\(100%, /);
    expect(ky).toMatch(/\.ky__panel \{[^}]*overflow: hidden/);
  });

  test('the 390px header keeps core actions inside the viewport', () => {
    expect(header).toMatch(/@media \(max-width: 30rem\) \{[\s\S]*\.tul-btn--cv \{\s*display: none;/);
    expect(header).toMatch(/\.tul-lang \.tul-btn \{[^}]*min-width: 2\.75rem[^}]*min-height: 2\.75rem/);
    expect(header).toMatch(/@media \(max-width: 25rem\) \{\s*\.tul-grade__live \{[^}]*clip-path: inset\(50%\)/);
    expect(header).toMatch(/@media \(max-width: 22rem\) \{\s*\.tul-btn--qr \{\s*display: none;/);
  });

  test('the 480px hero keeps Ver CV and WhatsApp side by side on the first screen', () => {
    expect(hero).toMatch(/@media \(max-width: 29\.999rem\) \{[\s\S]*\.hero__actions \{[^}]*grid-template-columns: 1fr 1fr/);
    expect(hero).not.toMatch(/\.cta--secondary \{\s*display: none;/);
    // The scroll cue is no longer a line in the copy: the portrait says it in a speech balloon.
    expect(hero).not.toContain('.hero__cue');
  });
});

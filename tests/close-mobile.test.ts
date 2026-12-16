import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

const ky = readFileSync(new URL('../src/components/tul/KyongYe.astro', import.meta.url), 'utf8');
const phone = (() => {
  const from = ky.indexOf('@media (max-width: 47.999rem) {');
  return from < 0 ? '' : ky.slice(from, ky.indexOf('@media (prefers-reduced-motion: reduce)', from));
})();
const rule = (selector: string) => {
  const at = phone.indexOf(`${selector} {`);
  return at < 0 ? '' : phone.slice(at, phone.indexOf('}', at) + 1);
};

describe('the close on phones reads top to bottom, not as one pinned screen', () => {
  test('phones unpin the close and drop the sliding door', () => {
    expect(rule(':global(html.js) .ky')).toContain('height: auto;');
    expect(rule(':global(html.js) .ky__pin')).toMatch(/position: static;[^}]*height: auto;/);
    expect(rule(':global(html.js) .ky__stage')).toContain('height: auto;');
    expect(rule(':global(html.js) .ky__door')).toContain('display: none;');
  });

  test('the manga panel opens the close as a low band: balloon and belt side by side', () => {
    expect(rule('.ky__stage')).toContain("grid-template-areas: 'panel' 'copy' 'chan' 'foot';");
    expect(rule('.ky__panel')).toContain("grid-template-areas: 'say belt';");
    expect(rule('.ky__panel')).toMatch(/height: 8\.5rem;/);
  });

  test('the footer is two rows: languages and back to top, then the credit, then NodoSur', () => {
    expect(rule('.ky__colophon')).toContain("grid-template-areas: 'langs top' 'credit credit' 'studio studio';");
    expect(rule('.ky__colophon')).toContain('border-top: var(--line) solid var(--ink-soft);');
  });

  test('back to top carries its arrow', () => {
    expect(ky).toMatch(/<a class="ky__top" href="#main">\{t\('tul\.close\.back'\)\}<Icon name="arrowUp" size=\{18\} \/><\/a>/);
  });

  test('wider screens keep the pinned door (previous behavior)', () => {
    expect(ky).toMatch(/:global\(html\.js\) \.ky__pin \{\s*position: sticky;\s*top: 0;\s*height: 100svh;/);
  });
});

const knot = (() => {
  try {
    return readFileSync(new URL('../src/components/tul/KnotBelt.astro', import.meta.url), 'utf8');
  } catch {
    return '';
  }
})();
const motion = (() => {
  const from = phone.indexOf('@media (prefers-reduced-motion: no-preference) {');
  return from < 0 ? '' : phone.slice(from);
})();

describe('on phones the closing panel inks in once it enters the screen', () => {
  test('the panel is an entrance of the scroll engine and draws its own frame', () => {
    expect(ky).toContain('<figure class="ky__panel" data-enter>');
    expect(ky).toContain('<span class="ky__frame" aria-hidden="true"><i></i><i></i><i></i><i></i></span>');
  });

  test('the black belt is detailed cloth: weave, stitching, a first-dan gold bar and frayed tips', () => {
    expect(knot).toContain('id="kb-weave"');
    expect(knot).toContain('url(#kb-weave)');
    expect(knot).toContain('stroke-dasharray="2 1.4"');
    expect(knot).toContain('fill="var(--dan-gold)"');
    expect(knot).toContain('class="kb__fray"');
    for (const part of ['kb__half-l', 'kb__half-r', 'kb__turn', 'kb__wrap', 'kb__tail-l', 'kb__tail-r']) {
      expect(knot).toContain(`class="${part}"`);
    }
  });

  test('the sequence plays only with motion allowed, when the panel is in: frame, lines, knot, balloon, sound', () => {
    expect(motion).not.toBe('');
    for (const name of ['ky-draw-x', 'ky-draw-y', 'ky-draw', 'ky-slide-l', 'ky-slide-r', 'ky-wrap', 'ky-swing-l', 'ky-swing-r', 'ky-pop', 'ky-stamp']) {
      expect(motion).toContain(`@keyframes ${name} {`);
    }
    expect(motion).toContain(':global(html.js) .ky__panel.is-in .ky__frame i:nth-child(odd) {');
    expect(motion).toContain(':global(html.js) .ky__panel:not(.is-in)');
  });
});

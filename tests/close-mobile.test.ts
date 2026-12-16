import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { ui } from '../src/i18n/ui';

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

  test('the footer is one ink frame of panels and, under it, two aligned rows', () => {
    const base = ky.slice(0, ky.indexOf('@media (max-width: 47.999rem) {'));
    expect(base).toMatch(/\.ky__channels \{[^}]*gap: var\(--line-strong\);[^}]*background-color: var\(--ink\);/);
    expect(base).toMatch(/\.ky__colophon \{[^}]*grid-template-areas: 'langs studio top' 'credit credit credit';/);
  });

  test('phones stack the channel panels, one per row, so no address breaks in two', () => {
    expect(rule('.ky__channels')).toContain('grid-template-columns: minmax(0, 1fr);');
    expect(rule('.ky__chan')).toContain("grid-template-areas: 'icon name value';");
  });

  test('back to top carries its arrow', () => {
    expect(ky).toMatch(/<a class="ky__top" href="#main">\{t\('tul\.close\.back'\)\}<Icon name="arrowUp" size=\{18\} \/><\/a>/);
  });

  test('wider screens keep the pinned door (previous behavior)', () => {
    expect(ky).toMatch(/:global\(html\.js\) \.ky__pin \{\s*position: sticky;\s*top: 0;\s*height: 100svh;/);
  });
});

const motion = (() => {
  const from = phone.indexOf('@media (prefers-reduced-motion: no-preference) {');
  return from < 0 ? '' : phone.slice(from);
})();

describe('on phones the closing panel inks in like a shonen manga panel', () => {
  test('the panel is an entrance of the scroll engine, with its frame, concentration lines and screentone', () => {
    expect(ky).toContain('<figure class="ky__panel" data-enter>');
    expect(ky).toContain('<span class="ky__frame" aria-hidden="true"><i></i><i></i><i></i><i></i></span>');
    expect(ky).toMatch(/<svg class="ky__burst"[^>]*aria-hidden="true"/);
    expect(ky).toContain('id="ky-tone"');
    expect(ky).toContain('concentrationLines()');
  });

  test('no onomatopoeia: the balloon closes the panel, lettered like a manga', () => {
    expect(ky).not.toContain('ky__onoma');
    expect(ky).not.toContain('tul.sfx.close');
    for (const lang of ['es', 'en', 'pt'] as const) {
      expect((ui[lang] as Record<string, string>)['tul.sfx.close']).toBeUndefined();
    }
    expect(rule('.ky__say :global(.balloon)')).toContain('text-transform: uppercase;');
  });

  test('the sequence plays only with motion allowed, once the panel is in: frame, inking, fill, lines, balloon', () => {
    expect(motion).not.toBe('');
    for (const name of ['ky-draw-x', 'ky-draw-y', 'ky-draw', 'ky-boil0', 'ky-boil1', 'ky-boil2', 'ky-tick', 'ky-pop', 'ky-jolt']) {
      expect(motion).toContain(`@keyframes ${name} {`);
    }
    expect(motion).toContain(':global(html.js) .ky__panel.is-in .ky__frame i:nth-child(odd) {');
    expect(motion).toContain(':global(html.js) .ky__panel.is-in :global(.pb__reveal) {');
    expect(motion).toContain(':global(html.js) .ky__panel.is-in :global(.pb__v0) {');
    expect(motion).toContain(':global(html.js) .ky__panel:not(.is-in)');
  });
});

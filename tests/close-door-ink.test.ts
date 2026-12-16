import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const ky = read('src/components/tul/KyongYe.astro');
const engine = read('src/scripts/tul.ts');
const beforePhone = ky.slice(0, ky.indexOf('@media (max-width: 47.999rem) {'));
const motion = ky.slice(ky.indexOf('The panel inks in once'));

describe('behind the sliding door the panel inks in once the door has finished opening', () => {
  test('the close tells the engine where its door is fully open: the end of the leaves travel', () => {
    expect(ky).toContain('--open: clamp(0, (var(--p, 0) - 0.1) / 0.75, 1);');
    expect(ky).toContain('data-door-open="0.85"');
    expect(ky).toContain('<div class="ky__door" data-door aria-hidden="true">');
  });

  test('a panel hidden behind a live door is not revealed by being on screen, only by the door or by focus', () => {
    expect(engine).toContain('if (behindDoor(el)) continue;');
    expect(engine).toContain('p >= doorOpen');
    expect(engine).toContain("addEventListener('focusin'");
  });

  test('the frame and the sequence apply at every width, not only on phones', () => {
    expect(beforePhone).toContain('.ky__frame i:nth-child(1) {');
    expect(motion).toContain(':global(html.js) .ky__panel.is-in :global(.pb__reveal) {');
    expect(ky.indexOf('The panel inks in once')).toBeGreaterThan(ky.indexOf('/* End of the phone layout. */'));
  });
});

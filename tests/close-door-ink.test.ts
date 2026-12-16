import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const ky = read('src/components/tul/KyongYe.astro');
const engine = read('src/scripts/tul.ts');
const beforePhone = ky.slice(0, ky.indexOf('@media (max-width: 47.999rem) {'));
const motion = ky.slice(ky.indexOf('The panel inks in once'));

describe('behind the sliding door the scroll inks the panel, and scrolling back up un-inks it', () => {
  test('the track has room for both: the door opens first, then the drawing', () => {
    expect(ky).toContain('height: calc(100svh + var(--door-run, 180svh));');
    expect(ky).toContain('--open: clamp(0, (var(--p, 0) - 0.05) / 0.4, 1);');
    expect(ky).toContain('data-door-open="0.45"');
    expect(ky).toContain('data-ink-end="0.95"');
    expect(ky).toContain('<div class="ky__door" data-door aria-hidden="true">');
  });

  test('the engine seeks the paused animations with the scroll, both ways', () => {
    expect(engine).toContain('if (behindDoor(el)) continue;');
    expect(engine).toContain('panel.getAnimations({ subtree: true })');
    expect(engine).toContain('animation.pause()');
    expect(engine).toContain('animation.currentTime = at * end;');
    expect(engine).toContain('clamp01((p - doorOpen) / (inkEnd - doorOpen))');
  });

  test('keyboard focus inside takes the door away and shows the finished drawing', () => {
    expect(engine).toContain("scene.matches(':focus-within')");
    expect(engine).toContain("addEventListener('focusin'");
    expect(engine).toContain("addEventListener('focusout'");
  });

  test('the frame and the sequence apply at every width, not only on phones', () => {
    expect(beforePhone).toContain('.ky__frame i:nth-child(1) {');
    expect(motion).toContain(':global(html.js) .ky__panel.is-in :global(.pb__reveal) {');
    expect(ky.indexOf('The panel inks in once')).toBeGreaterThan(ky.indexOf('/* End of the phone layout. */'));
  });
});

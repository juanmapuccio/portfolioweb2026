// Fixes from the visual review of the published site (2026-12-14).
import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { PASSAGE_SVH } from '../src/scripts/passage';
import { martialExperienceData } from '../src/data/martialExperience';

const read = (path: string) => readFileSync(path, 'utf8');
const tying = read('src/components/tul/BeltTying.astro');
const header = read('src/components/tul/TulHeader.astro');
const engine = read('src/scripts/tul.ts');

describe('visual review', () => {
  test('phone: the belt and one principle share the pinned screen, so no title is ever covered', () => {
    expect(tying).toContain('class="bt__pin"');
    expect(tying).toMatch(/@media \(max-width: 63\.999rem\)[\s\S]*\.bt\[data-at\]/);
    expect(read('src/scripts/beltTie.ts')).toContain('dataset.at');
  });

  test('red to black is short, and the black header follows a short pure-ink stretch after the flip', () => {
    expect(PASSAGE_SVH.wide).toBeLessThanOrEqual(80);
    expect(PASSAGE_SVH.narrow).toBeLessThanOrEqual(70);
    expect(read('src/components/tul/BlackBeltWork.astro')).toContain('margin-top: calc(var(--ink-hold) - (var(--tail) * var(--pass-h) + 100svh));');
  });

  test('phone: back to top only shows while scrolling up', () => {
    expect(read('src/components/tul/BackToTop.astro')).toContain('goingUp');
  });

  test('the header marks the black belt at the flip, stays centred and drops the paper chips', () => {
    expect(engine).toMatch(/function setField[\s\S]*setBelt\('negro'\)/);
    expect(header).toContain('grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr)');
    expect(header).not.toContain(":is(.tul-belts a, .tul-belts-panel__mark)");
  });

  test('the grade button names the grade', () => {
    expect(header).toContain('aria-label={gradeName}');
    expect(engine).toContain("indicator?.setAttribute('aria-label'");
  });

  test('the hero caption says the ready stance out loud', () => {
    expect(read('src/components/tul/HeroJoonbi.astro')).toContain("<span>{t('tul.hero.ready')}</span>");
  });

  test('small text is at least 14px', () => {
    expect(read('src/styles/tul/tokens.css')).toContain('--step--1: clamp(0.875rem');
  });

  test('one name for the school', () => {
    for (const { stages } of Object.values(martialExperienceData)) {
      const white = stages.find((s) => s.beltKey === 'blanco')!;
      expect(white.detail + white.lede).not.toContain('Manuel Belgrano');
    }
  });
});

describe('the black chapter waits under the red belt', () => {
  test('it does not rename the header before the field flips, and its link lands on the heading', () => {
    expect(engine).toContain("target.id === 'primer-dan' && !reduced && root.dataset.field !== 'dark'");
    expect(read('src/components/tul/BlackBeltWork.astro')).toContain('scroll-margin-top: 0;');
  });
});

describe('nothing of the black chapter shows before the field flips', () => {
  test('it is clipped away while the page is light, only when the passage is running', () => {
    expect(engine).toContain("if (flips) root.dataset.passage = 'on';");
    expect(read('src/components/tul/BlackBeltWork.astro')).toMatch(
      /:global\(html\.js\[data-passage\]:not\(\[data-field='dark'\]\)\) \.bw \{\s*clip-path: inset\(100%\);/
    );
  });
});

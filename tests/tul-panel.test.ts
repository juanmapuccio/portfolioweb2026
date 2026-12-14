import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { martialExperienceData } from '../src/data/martialExperience';
import { ui } from '../src/i18n/ui';

const read = (p: string) => readFileSync(p, 'utf8');
const engine = read('src/scripts/tul.ts');

const PAGES = [
  ['src/pages/index.astro', 'es'],
  ['src/pages/en/index.astro', 'en'],
  ['src/pages/pt/index.astro', 'pt']
] as const;

describe('experience panel markup', () => {

  test('the condensed home does not mount the panel (the detail lives in /cv/)', () => {
    for (const [file] of PAGES) expect(read(file)).not.toContain('<ExperiencePanel');
  });
});

describe('panel i18n and data', () => {
  for (const lang of ['es', 'en', 'pt'] as const) {
    test(`${lang} has the panel keys and every position has what the panel shows`, () => {
      const dict = ui[lang] as Record<string, string>;
      for (const key of ['tul.panel.close', 'tul.chapter.more']) {
        expect(dict[key]?.length).toBeGreaterThan(0);
        expect(dict[key]).not.toContain('—');
      }
      const ids = martialExperienceData[lang].stages.flatMap((s) => s.positions.map((p) => p.id));
      expect(new Set(ids).size).toBe(ids.length);
      for (const stage of martialExperienceData[lang].stages) {
        expect(stage.lede.length).toBeGreaterThan(0);
        expect(stage.line.length).toBeGreaterThan(0);
        for (const p of stage.positions) {
          for (const field of [p.dates, p.role, p.org, p.teaser, p.description]) expect(field.length).toBeGreaterThan(0);
        }
      }
    });
  }

  test('es, en and pt expose the same position ids', () => {
    const idsOf = (l: 'es' | 'en' | 'pt') => martialExperienceData[l].stages.flatMap((s) => s.positions.map((p) => p.id));
    expect(idsOf('en')).toEqual(idsOf('es'));
    expect(idsOf('pt')).toEqual(idsOf('es'));
  });
});

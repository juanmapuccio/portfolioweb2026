import { describe, expect, test } from 'bun:test';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { TUL_CHAPTERS } from '../src/data/tuls';
import { ui } from '../src/i18n/ui';

const read = (p: string) => readFileSync(p, 'utf8');
const engine = read('src/scripts/tul.ts');

const ORDER = ['blanco', 'amarillo', 'verde', 'azul', 'rojo', 'negro'] as const;
const PAGES = [
  ['src/pages/index.astro', 'es'],
  ['src/pages/en/index.astro', 'en'],
  ['src/pages/pt/index.astro', 'pt']
] as const;

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

// The home no longer mounts the long chapters (condensed landing, tests/tul-landing.test.ts); the component
// stays available and keeps its own structure tests below.
describe('chapter mounting', () => {
  for (const [file, lang] of PAGES) {
    test(`${lang}: the condensed home mounts no chapter`, () => {
      expect(read(file)).not.toContain('<TulChapter');
    });
  }
});

describe('milestone rows match the tul stops', () => {
  test('every position stop of every belt has a matching position id in each language', async () => {
    const { martialExperienceData } = await import('../src/data/martialExperience');
    for (const lang of ['es', 'en', 'pt'] as const) {
      for (const key of ORDER) {
        const stage = martialExperienceData[lang].stages.find((s) => s.beltKey === key)!;
        const ids = new Set(stage.positions.map((p) => p.id));
        const chap = TUL_CHAPTERS[key];
        const refs = key === 'negro' ? [chap.frame!] : chap.forms[0].stops.map((s) => s.ref);
        const positionRefs = refs.filter((r) => r.kind === 'position');
        expect(positionRefs.length).toBeGreaterThan(0);
        for (const ref of positionRefs) expect(ids.has(ref.id)).toBe(true);
      }
    }
  });
});

describe('chapter i18n', () => {
  const keys = [
    'tul.chapter.more',
    'tul.chapter.diagram',
    'tul.chapter.movements',
    'tul.chapter.passages',
    'tul.chapter.tulLabel',
    'tul.chapter.passageOf',
    'tul.project.problem',
    'tul.project.solution',
    'tul.project.impact',
    'tul.project.stack',
    'tul.project.visit',
    'tul.auto.title',
    'tul.auto.in',
    'tul.auto.step1',
    'tul.auto.step2',
    'tul.auto.step3',
    'tul.auto.out'
  ];
  for (const lang of ['es', 'en', 'pt'] as const) {
    test(`${lang} has every chapter key, with no em-dash`, () => {
      const dict = ui[lang] as Record<string, string>;
      for (const key of keys) {
        expect(dict[key]?.length).toBeGreaterThan(0);
        expect(dict[key]).not.toContain('—');
      }
    });
  }
});

describe('authorship and engine guards', () => {
  test('no component or data file names work that is not Juan\'s', () => {
    const files = [...walk('src/components/tul'), ...walk('src/data'), 'src/scripts/tul.ts', 'src/i18n/ui.ts'];
    for (const file of files) {
      const src = read(file);
      for (const word of ['Stoky', 'Inmotuls', 'Credituls', 'Abogac']) {
        expect(src.includes(word)).toBe(false);
      }
    }
  });

  test('the engine has no Lenis and no raw requestAnimationFrame', () => {
    expect(engine).not.toContain('new Lenis');
    expect(engine).not.toContain('requestAnimationFrame');
  });

  test('the engine tracks the active belt without a field flip and keeps the passage form labels', () => {
    expect(engine).toContain('activeBelt');
    expect(engine).toContain('data-form-label');
    expect(engine).not.toContain('TIE_AT');
    expect(engine).not.toContain('dataset.nextBelt');
  });
});

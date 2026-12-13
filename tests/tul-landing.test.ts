import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { ui } from '../src/i18n/ui';

const read = (p: string) => readFileSync(p, 'utf8');
const PAGES = [
  ['src/pages/index.astro', 'es'],
  ['src/pages/en/index.astro', 'en'],
  ['src/pages/pt/index.astro', 'pt']
] as const;
const MANGA = 'src/components/tul/MangaBelts.astro';
const BLACK = 'src/components/tul/BlackBeltWork.astro';
const HELPERS = 'src/components/tul/mangaBelts.ts';

describe('condensed home composition', () => {
  for (const [file, lang] of PAGES) {
    test(`${lang}: hero, the belt manga, the one passage to black, black belt work, close`, () => {
      const src = read(file);
      const tags = [...src.matchAll(/<(HeroJoonbi|MangaBelts|InkPassage|BlackBeltWork|KyongYe|TulChapter|Principles|TechSheet)\b([^>]*)\/>/g)];
      expect(tags.map((m) => m[1])).toEqual(['HeroJoonbi', 'MangaBelts', 'InkPassage', 'BlackBeltWork', 'KyongYe']);
      for (const m of tags.filter((t) => t[1] !== 'InkPassage')) expect(m[2]).toContain(`lang="${lang}"`);
      expect(src).toContain('<InkPassage from="rojo" to="negro" />');
    });

    test(`${lang}: the long chapters, principles, sheet and experience panel are gone from the home`, () => {
      const src = read(file);
      for (const name of ['TulChapter', 'Principles', 'TechSheet', 'ExperiencePanel']) expect(src).not.toContain(name);
      expect(src.match(/<InkPassage /g)?.length).toBe(1);
    });
  }
});

describe('belt manga', () => {
  test('the component and its helper exist', () => {
    expect(existsSync(MANGA)).toBe(true);
    expect(existsSync(HELPERS)).toBe(true);
  });

  test('one page per coloured belt, in order', async () => {
    const { MANGA_BELTS } = await import('../src/components/tul/mangaBelts');
    expect([...MANGA_BELTS]).toEqual(['blanco', 'amarillo', 'verde', 'azul', 'rojo']);
  });

  test('a summary first, then each page is a section that carries its belt, with real text in its panels', () => {
    const src = read(MANGA);
    expect(src.indexOf('class="mb__index"')).toBeLessThan(src.indexOf('class:list={[\'mb__page\''));
    expect(src).toContain('<ol class="mb__index"');
    expect(src).toMatch(/<section\s+id=\{`mb-\$\{page\.key\}`\}/);
    expect(src).toContain('data-belt={page.key}');
    for (const field of ['page.name', 'page.motto', 'page.symbol', 'page.line', 'page.title', 'position.role', 'position.org']) {
      expect(src).toContain(`{${field}}`);
    }
  });

  test('every panel is a scroll scene that settles; nothing is hidden without JS or with reduced motion', () => {
    const src = read(MANGA);
    expect(src.match(/class="mb__panel [^"]*" data-tul-scene data-scene-span="settle"/g)?.length).toBe(4);
    const css = src.slice(src.indexOf('<style>'));
    const still = css.slice(0, css.indexOf('@media (prefers-reduced-motion: no-preference)')).replace(/\/\*[\s\S]*?\*\//g, '');
    expect(still).not.toMatch(/clip-path|opacity: 0/);
    expect(css).toContain(':global(html.js) .mb__panel {');
  });

  test('no 3D is left on the page', () => {
    expect(existsSync('src/scripts/belt3d')).toBe(false);
    expect(read('src/components/tul/HeroJoonbi.astro')).not.toMatch(/belt3d|Ver en 3D|view3d/);
    expect(read('package.json')).not.toMatch(/"three"/);
  });
});

describe('black belt work', () => {
  test('carries the negro belt (black field) and the four projects', () => {
    const src = read(BLACK);
    expect(src).toMatch(/<section[^>]*data-belt="negro"/);
    expect(src).toContain("['nodosur', 'nodofit', 'satori', 'donpizza']");
    // P3: NodoFit renders first as the lead case; the other three keep their fixed relative order in the index.
    expect(src).toContain("const LEAD_ID = 'nodofit'");
    expect(src).toContain('const others = projects.filter((p) => p.id !== LEAD_ID)');
    expect(src).toContain('projectsContent');
    expect(src).toContain('skillsData');
  });

  test('project links open in a new tab and say so', () => {
    const src = read(BLACK);
    expect(src).toContain('target="_blank" rel="noopener noreferrer"');
    expect(src).toContain("t('tul.cv.newTab')");
  });
});

describe('close', () => {
  test('Kyong-ye keeps #contacto and links to the full CV of its language', () => {
    const src = read('src/components/tul/KyongYe.astro');
    expect(src).toContain('id="contacto"');
    expect(src).toContain("localePaths[lang] + 'cv/'");
    expect(src).toContain("t('tul.close.cv')");
  });
});

describe('landing i18n', () => {
  const keys = ['tul.sprint.title', 'tul.black.title', 'tul.black.stack', 'tul.close.cv'];
  for (const lang of ['es', 'en', 'pt'] as const) {
    test(`${lang} has every landing key, with no em-dash`, () => {
      const dict = ui[lang] as Record<string, string>;
      for (const key of keys) {
        expect(dict[key]?.length).toBeGreaterThan(0);
        expect(dict[key]).not.toContain('—');
      }
    });
  }
});

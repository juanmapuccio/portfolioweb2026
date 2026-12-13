import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { RETURN_FORM } from '../src/data/tuls';
import { contactData } from '../src/data/contact';
import { ui } from '../src/i18n/ui';

const read = (p: string) => readFileSync(p, 'utf8');
const PAGES = [
  ['src/pages/index.astro', 'es'],
  ['src/pages/en/index.astro', 'en'],
  ['src/pages/pt/index.astro', 'pt']
] as const;
const COMPONENTS = ['Principles', 'TechSheet', 'KyongYe'].map((n) => `src/components/tul/${n}.astro`);

describe('close mounting', () => {
  for (const [file, lang] of PAGES) {
    test(`${lang}: Kyong-ye closes the page right after the black belt work`, () => {
      const src = read(file);
      const tags = [...src.matchAll(/<(HeroJoonbi|MangaBelts|BlackBeltWork|Principles|TechSheet|KyongYe) lang="(\w+)" \/>/g)];
      expect(tags.map((m) => m[1]).slice(-2)).toEqual(['BlackBeltWork', 'KyongYe']);
      expect(tags.every((m) => m[2] === lang)).toBe(true);
    });
  }
});

describe('anchors', () => {
  test('exactly one element has id="contacto" among the mounted tul components', () => {
    const files = [
      ...COMPONENTS,
      'src/components/tul/TulChapter.astro',
      'src/components/tul/HeroJoonbi.astro',
      'src/components/tul/TulHeader.astro',
      'src/components/tul/MangaBelts.astro',
      'src/components/tul/BlackBeltWork.astro'
    ];
    const hits = files.flatMap((f) => [...read(f).matchAll(/\bid="contacto"/g)]);
    expect(hits.length).toBe(1);
    expect(read('src/components/tul/KyongYe.astro')).toContain('id="contacto"');
  });

  test('the section ids exist, the header points at #contacto and the hero skip at #recorrido', () => {
    expect(read('src/components/tul/Principles.astro')).toContain('id="principios"');
    expect(read('src/components/tul/TechSheet.astro')).toContain('id="hoja-tecnica"');
    expect(read('src/components/tul/TulHeader.astro')).toContain('href="#contacto"');
    expect(read('src/components/tul/HeroJoonbi.astro')).toContain('href="#recorrido"');
  });

  test('the three sections carry the negro belt (1st dan in the header) and so take the black field', () => {
    const base = read('src/styles/tul/base.css');
    // Every section that carries data-belt="negro" is covered by the black-field rules in base.css
    // (CSS fallback) and by html[data-field="dark"] (flood).
    expect(base).toContain("main > section[data-belt='negro']");
    for (const f of COMPONENTS) {
      const src = read(f);
      expect(src).toMatch(/<section[^>]*data-belt="negro"/);
      expect(src).not.toContain('data-grade-belt');
    }
  });
});

describe('contact channels', () => {
  for (const lang of ['es', 'en', 'pt'] as const) {
    test(`${lang}: the data keeps five channels (the CV page lists them all), each with a real href scheme`, () => {
      const channels = contactData[lang].channels;
      expect(channels.map((c) => c.id)).toEqual(['whatsapp', 'email', 'linkedin', 'github', 'nodosur']);
      for (const c of channels) expect(/^(mailto:|https:\/\/)/.test(c.url)).toBe(true);
      expect(channels.find((c) => c.id === 'email')?.url.startsWith('mailto:')).toBe(true);
      expect(channels.find((c) => c.id === 'whatsapp')?.url.startsWith('https://wa.me/')).toBe(true);
    });
  }
});

describe('RETURN_FORM', () => {
  test('is a closed path inside the unit square', () => {
    const p = RETURN_FORM.path;
    expect(p.length).toBeGreaterThan(3);
    expect(p[0]).toEqual(p[p.length - 1]);
    for (const [x, y] of p) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(1);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(1);
    }
  });

  test('starts at the footprints of the hero (centre of the white diagram)', () => {
    expect(RETURN_FORM.path[0]).toEqual([0.5, 0.5]);
  });
});

describe('technical sheet', () => {
  const sheet = read('src/components/tul/TechSheet.astro');
  const skills = read('src/data/skills.ts');

  test('is a definition list with a heading and the Drive CV link', () => {
    expect(sheet).toContain('<dl');
    expect(read('src/data/cvSheet.ts')).toContain('CV_URL');
    expect(sheet).toContain('target="_blank" rel="noopener noreferrer"');
  });

  test('the data holds all five certifications with their year and English B2, in every language', () => {
    for (const name of ['AWS Certified Cloud Practitioner (2025)', 'AZ-900 (2025)', 'Google Cloud Computing Foundations (2024)', 'CS50: Introduction to Computer Science', '(2022)']) {
      expect(skills.split(name).length - 1).toBe(3);
    }
    for (const lang of ['es', 'en', 'pt'] as const) expect(ui[lang]['tul.sheet.lang.en']).toContain('B2');
  });
});

describe('copy and glyph rules', () => {
  test('no hangul in the new components', () => {
    for (const f of COMPONENTS) expect(/[ᄀ-ᇿ㄰-㆏가-힯]/.test(read(f))).toBe(false);
  });

  test('new i18n strings are complete, in first person, with no em-dash', () => {
    const keys = Object.keys(ui.es).filter((k) => /^tul\.(principles|sheet|close)\./.test(k));
    expect(keys.length).toBeGreaterThan(10);
    for (const lang of ['es', 'en', 'pt'] as const) {
      for (const k of keys) {
        const v = (ui[lang] as Record<string, string>)[k];
        expect(typeof v).toBe('string');
        expect(v.includes('—')).toBe(false);
        expect(/Stoky|Inmotuls|Credituls|Abogac/i.test(v)).toBe(false);
      }
    }
  });

  test('the engine has no grade override workaround', () => {
    const engine = read('src/scripts/tul.ts');
    expect(engine).not.toContain('gradeBelt');
    expect(engine).not.toContain('nextGradeBelt');
  });
});

describe('single-viewport close: the black belt tied (Kyong-ye)', () => {
  const strip = (s: string) => s.split(String.fromCharCode(13)).join('').replace(/\/\*[\s\S]*?\*\//g, '');
  const ky = strip(read('src/components/tul/KyongYe.astro'));
  const kyCss = ky.slice(ky.indexOf('<style>'));
  const engine = read('src/scripts/tul.ts');

  test('the close is one screen: no tall pinned track, no sticky stage, one 100svh section', () => {
    expect(kyCss).not.toMatch(/100svh \+ var\(--n/);
    expect(kyCss).not.toContain('position: sticky');
    expect(ky).not.toMatch(/style="--n:/);
    expect(kyCss).toMatch(/\.ky__stage \{[^}]*min-height: 100svh/);
  });

  test('the channels and the colophon live inside the one stage (the footer is part of the screen)', () => {
    const stage = ky.slice(ky.indexOf('class="ky__stage"'), ky.indexOf('<style>'));
    expect(stage).toContain('class="ky__channels"');
    expect(stage).toContain('<footer class="ky__colophon"');
    expect(ky).not.toContain('ky__after');
  });

  test('no tatami and no floor diagram: the closing panel is the black belt, tied, with its caption', () => {
    expect(ky).not.toContain('FloorDiagram');
    expect(ky).not.toContain('RETURN_FORM');
    expect(ky).not.toContain('tatami');
    expect(ky).toMatch(/<BeltMark beltKey="negro" animate/);
    expect(ky).toContain("t('tul.close.label')} · {t('tul.close.ready')}");
  });

  test('content kept: CTAs, CV link of the language, four channel items, languages and the back link', () => {
    expect(ky).toContain('id="contacto"');
    expect(ky).toContain("localePaths[lang] + 'cv/'");
    expect(ky).toContain('items.map(');
    for (const key of ['tul.close.cta', 'tul.close.whatsapp', 'tul.close.cv', 'tul.close.channels', 'tul.close.back', 'tul.hero.availability', 'contact.footer', 'tul.lang.label']) {
      expect(ky).toContain(`t('${key}')`);
    }
  });

  test('ink colours only, no gradient, shadow, blend mode or filter', () => {
    expect(kyCss).not.toMatch(/gradient|box-shadow|mix-blend-mode|filter:|#[0-9a-f]{3,6}\b/i);
  });

  test('the concentration lines are decoration: hidden from assistive tech, desktop only, gone in the lite mode', () => {
    expect(ky).toMatch(/<svg class="ky__focus"[^>]*aria-hidden="true"/);
    expect(kyCss).toMatch(/\.ky__focus \{[^}]*display: none/);
    expect(read('src/styles/tul/base.css')).toMatch(/html\.lite \.ky__focus/);
    expect(engine).not.toContain('initInkDrops');
  });
});

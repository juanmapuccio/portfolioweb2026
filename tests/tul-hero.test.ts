import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { ui } from '../src/i18n/ui';
import { BELTS } from '../src/data/martialExperience';

const read = (p: string) => readFileSync(p, 'utf8');
const hero = read('src/components/tul/HeroJoonbi.astro');
const diagram = read('src/components/tul/FloorDiagram.astro');
// The route, ghost line and stops are drawn by the isometric SVG the diagram mounts.
const iso = read('src/components/tul/TatamiIso.astro');
const engine = read('src/scripts/tul.ts');
const layout = read('src/layouts/TulLayout.astro');

describe('tul hero', () => {
  test('has exactly one h1', () => {
    expect(hero.match(/<h1[\s>]/g)?.length).toBe(1);
  });

  test('primary CTA opens the Drive CV in a new tab', () => {
    expect(hero).toContain('const CV_HREF = CV_PDF_HREF');
    expect(hero).toMatch(/class="cta cta--primary" href=\{CV_HREF\} target="_blank" rel="noopener noreferrer"/);
  });

  test('secondary CTA opens WhatsApp in a new tab', () => {
    expect(hero).toMatch(/class="cta cta--secondary" href=\{whatsapp\.url\} target="_blank" rel="noopener noreferrer"/);
  });

  test('the skip link shows only while the book pins the hero and lands on the belts', () => {
    expect(hero).toContain('<a class="hero__skip" href="#recorrido">');
    expect(hero).toMatch(/\.hero__skip \{\s*display: none;/);
    expect(hero).toMatch(/:global\(html\.hero-book\) \.hero__skip \{\s*display: inline-flex;/);
    expect(read('src/components/tul/MangaBelts.astro')).toContain('<section id="recorrido"');
  });

  test('no floor diagram: the portrait stands alone unless the WebGL book runs', () => {
    expect(hero).not.toContain('FloorDiagram');
    expect(hero).not.toContain('data-tul-scene');
  });

  test('the hero is pinned only while the WebGL book runs', () => {
    expect(hero).toMatch(/:global\(html\.hero-book\) \.hero__stage \{\s*position: sticky;/);
    // Below 62rem only the book pins (full screen, one page at a time), still only under html.hero-book.
    expect(hero).toMatch(/:global\(html\.hero-book\) \.hero__book \{\s*position: sticky;/);
    expect(hero.match(/position: sticky/g)?.length).toBe(2);
    expect(hero).toContain("bootHeroBook()");
    const boot = read('src/scripts/heroBook.ts');
    expect(boot).toContain('prefers-reduced-motion: reduce');
    expect(boot).toContain("classList.remove('hero-book'");
  });

  test('the hero is rendered on all three pages', () => {
    for (const [file, lang] of [
      ['src/pages/index.astro', 'es'],
      ['src/pages/en/index.astro', 'en'],
      ['src/pages/pt/index.astro', 'pt']
    ] as const) {
      expect(read(file)).toContain(`<HeroJoonbi lang="${lang}" />`);
    }
  });
});

describe('FloorDiagram', () => {
  test('draws the line of movement with pathLength="1"', () => {
    expect(iso).toContain('pathLength="1"');
  });

  test('is decorative and fully drawn without --draw', () => {
    expect(iso).toContain('aria-hidden="true"');
    expect(diagram).toContain('aria-hidden="true"');
    expect(iso).toContain('var(--draw, 1)');
  });
});

describe('tul engine', () => {
  test('uses native scroll: no Lenis', () => {
    expect(engine).not.toContain('new Lenis');
    expect(engine).not.toMatch(/from 'lenis'/);
  });

  test('schedules no raw requestAnimationFrame loop', () => {
    expect(engine).not.toContain('requestAnimationFrame');
  });

  test('honours prefers-reduced-motion', () => {
    expect(engine).toContain('prefers-reduced-motion: reduce');
  });

  test('is loaded from TulLayout', () => {
    expect(layout).toContain("import '../scripts/tul.ts'");
  });
});

describe('hero i18n', () => {
  const keys = ['tul.hero.availability', 'tul.hero.role', 'tul.hero.cta.whatsapp', 'tul.hero.skip', 'tul.hero.diagramNote', 'tul.hero.ready', 'tul.hero.readyShort', 'tul.hero.cue'];

  for (const lang of ['es', 'en', 'pt'] as const) {
    test(`${lang} has every tul.hero key and the reused hook and CV keys`, () => {
      const dict = ui[lang] as Record<string, string>;
      for (const key of [...keys, 'header.role', 'hero.tagline', 'hero.btn.cv', 'header.name']) {
        expect(dict[key]?.length).toBeGreaterThan(0);
      }
    });

    test(`${lang} copy has no em-dash`, () => {
      const dict = ui[lang] as Record<string, string>;
      for (const key of keys) expect(dict[key]).not.toContain('—');
    });
  }
});

describe('grade labels and diagram contract', () => {
  test('gup and dan labels use the ordinal indicator U+00BA, never the degree sign U+00B0', () => {
    for (const belt of Object.values(BELTS)) {
      expect(belt.gup).not.toContain('°');
      expect(belt.gup).toContain('º');
    }
  });

  test('FloorDiagram takes the ready label as a prop and imports no i18n', () => {
    expect(diagram).toContain('readyLabel');
    expect(diagram).not.toMatch(/i18n/);
    expect(iso).toContain('readyLabel');
    expect(iso).not.toMatch(/i18n/);
  });

  test('the floor draws a ghost of the full route', () => {
    expect(iso).toContain('tiso-ghost');
  });
});

describe('portrait and entrance', () => {
  test('the portrait goes through astro:assets, not the raw PNG in public/', () => {
    expect(hero).toContain("from 'astro:assets'");
    expect(hero).toContain('<Picture');
    expect(hero).toContain("../../assets/fotojmPerfil.png");
    expect(hero).not.toContain('/fotojmPerfil.PNG');
  });

  test('the portrait is eager, high priority and sized', () => {
    expect(hero).toContain('fetchpriority="high"');
    expect(hero).toContain('loading="eager"');
    expect(hero).toMatch(/width=\{\d+\}/);
    expect(hero).toMatch(/height=\{\d+\}/);
    expect(hero).toContain("formats={['avif', 'webp']}");
  });

  test('the portrait alt exists in es, en and pt', () => {
    for (const lang of ['es', 'en', 'pt'] as const) {
      expect((ui[lang] as Record<string, string>)['hero.portraitAlt']?.length).toBeGreaterThan(0);
    }
  });

  test('the intro is gated by a JS-set class and every entrance rule hangs off it', () => {
    expect(layout).toContain("c.add('tul-intro')");
    expect(layout).toContain('prefers-reduced-motion: reduce');
    expect(engine).toContain("'tul-intro'");
    const rules = hero.match(/^\s*:global\(html\.tul-intro\)[^{]*\{/gm) ?? [];
    expect(rules.length).toBeGreaterThan(5);
    expect(hero).not.toMatch(/^\s*\.hero__[a-z]+\s*\{[^}]*animation:/m);
  });

  test('FloorDiagram exposes a portrait slot', () => {
    expect(diagram).toContain('name="portrait"');
  });
});

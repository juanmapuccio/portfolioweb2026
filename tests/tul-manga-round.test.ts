import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { contactData } from '../src/data/contact';
import { ui } from '../src/i18n/ui';

const read = (p: string) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const LANGS = ['es', 'en', 'pt'] as const;
const header = read('src/components/tul/TulHeader.astro');
const hero = read('src/components/tul/HeroJoonbi.astro');
const close = read('src/components/tul/KyongYe.astro');

describe('availability and close copy', () => {
  const availability = { es: 'Abierto a propuestas · Rosario', en: 'Open to work · Rosario', pt: 'Aberto a propostas · Rosário' } as const;
  const title = {
    es: 'Trabajemos juntos.',
    en: "Let's work together.",
    pt: 'Vamos trabalhar juntos.'
  };
  for (const lang of LANGS) {
    test(`${lang}: availability, close title and CV description`, () => {
      expect(ui[lang]['tul.hero.availability']).toBe(availability[lang]);
      expect(contactData[lang].title).toBe(title[lang]);
      expect(ui[lang]['tul.cv.meta.description']).not.toMatch(/full-time|tempo integral/i);
    });
  }

  test('the timeline no longer pleads availability', () => {
    expect(read('src/data/martialExperience.ts')).not.toMatch(/full-time (real|availability)|Disponibilidad full-time|Disponibilidade full-time/i);
  });

  test('the hero has one CV button, to the quick CV page of the language', () => {
    expect(hero).not.toContain('CvShortcut');
    expect(hero).toContain("localePaths[lang] + 'cv/'");
  });
});

describe('one icon family', () => {
  test('buttons and links use Icon.astro, with no hand drawn icon paths', () => {
    expect(read('src/components/tul/Icon.astro')).toContain('@phosphor-icons/core/assets/regular/');
    for (const name of ['TulHeader', 'HeroJoonbi', 'KyongYe', 'BackToTop', 'QRModal', 'QuickCv', 'ExternalDocIcon']) {
      const src = read(`src/components/tul/${name}.astro`);
      expect(src).not.toMatch(/<svg[^>]*viewBox="0 0 (16|20|24) /);
    }
  });
});

describe('belt selector', () => {
  test('the diagram legend is gone', () => {
    expect(header).not.toContain('tul-legend');
    for (const lang of LANGS) expect(Object.keys(ui[lang]).filter((k) => k.startsWith('tul.legend.'))).toEqual([]);
  });

  test('the header links the six belts and the grade button opens the same list', () => {
    expect(header).toContain('data-belt-link');
    expect(header).toContain("'primer-dan'");
    expect(header).toContain('popovertarget="tul-belts"');
    expect(header).toContain('id="tul-belts"');
  });

  test('the engine marks the current belt', () => {
    expect(read('src/scripts/tul.ts')).toContain('[data-belt-link]');
  });
});

describe('close', () => {
  test('keeps WhatsApp as the call to action and email in the channel list', () => {
    expect(close).toContain('whatsapp.url');
    expect(close).toContain('closeChannels(lang)');
  });
});

describe('splash', () => {
  const layout = read('src/layouts/TulLayout.astro');
  const splash = read('src/scripts/splash.ts');
  const ink = read('src/components/tul/InkSplash.astro');

  test('plays once per session on desktop home pages only (skipped on lite/mobile for instant QR entry)', () => {
    expect(layout).toContain("sessionStorage.getItem('tul-splash-seen')");
    expect(layout).toContain("!c.contains('lite')");
    const pattern = layout.match(/var isHome = (\/\^.+\/)\.test\(location\.pathname\);/);
    expect(pattern).not.toBeNull();
    const home = new RegExp(pattern![1].slice(1, -1));
    for (const p of ['/', '/en/', '/pt/', '/en', '/index.html']) expect(home.test(p)).toBe(true);
    for (const p of ['/cv/', '/en/cv/', '/pt/cv/']) expect(home.test(p)).toBe(false);
  });

  test('lasts under two seconds and the hero entrance waits for it', () => {
    expect(splash).toContain('const EXIT_AT = 2.45');
    expect(splash).toContain('const SPEED = 1.8');
    expect(ink).toContain('--splash-delay: 1.36s');
  });

  test('is a manga panel with focus lines and stays skippable', () => {
    expect(ink).toContain('splash__panel');
    expect(ink).toContain('splash__focus');
    expect(splash).toContain("'pointerdown', 'keydown', 'wheel', 'touchstart'");
  });
});

describe('hero book', () => {
  const scene = read('src/scripts/heroBookScene.ts');
  const cover = scene.slice(scene.indexOf('const coverFront'), scene.indexOf('const twoPanels'));

  test('the cover is the portrait and the belts, without repeating the name and role', () => {
    expect(cover).toContain('grayPortrait');
    expect(cover).toContain('screentone(');
    expect(cover).not.toContain('nameLines');
    expect(cover).not.toContain('data.role');
  });

  test('pages have a spine shadow and darken while turning', () => {
    expect(scene).toContain('smoothstep(0.0, 0.2, vUv.x)');
    expect(scene).toContain('uniform float uLift');
  });

  test('phones scroll less to read it', () => {
    expect(hero).toContain('height: 280svh');
    expect(hero).not.toContain('height: 340svh');
    // Longer than the 220svh that let one swipe turn a page, still shorter than the first 340svh.
  });
});

describe('black belt spread', () => {
  const black = read('src/components/tul/BlackBeltWork.astro');
  const css = black.slice(black.indexOf('<style>'));

  test('no title page, sound effect or scroll-faded panels', () => {
    for (const gone of ['bw__cover', 'bw__sfx', 'bw__rays', 'bw__flash']) expect(black).not.toContain(gone);
    expect(css).not.toContain('opacity: var(--c)');
  });
  test('the title and each panel are drawn by the scroll (a wipe and a rise), and the text never fades', () => {
    expect(black).toMatch(/<h3[^>]*class="bw__sub[^"]*"[^>]*data-tul-scene[^>]*data-scene-span="reveal"/);
    expect(black).toMatch(/data-enter data-tul-scene data-scene-span="reveal"/);
    expect(css).toMatch(/\.bw__sub \{[^}]*clip-path: inset\([^}]*var\(--k\)/);
    expect(css).toMatch(/\.bw__panel \{[^}]*clip-path: inset\([^}]*var\(--k\)[^}]*transform: translateY/);
    expect(css).not.toMatch(/\.bw__(sub|panel)[^{]*\{[^}]*opacity:\s*var\(--/);
    expect(read('src/scripts/tul.ts')).toContain('[data-enter]');
  });
});

describe('splash cap', () => {
  test('never outstays a slow device', () => {
    expect(read('src/scripts/splash.ts')).toContain('setTimeout(() => tl.progress(1), MAX_MS)');
  });
});

describe('hero book portrait', () => {
  test('crops the real pixels of the file, not the density-corrected size of a srcset image', () => {
    const scene = read('src/scripts/heroBookScene.ts');
    expect(scene).toContain('createImageBitmap(');
    expect(scene).not.toContain('naturalWidth * 0.94');
  });
});

describe('no long dashes in the content', () => {
  test('experience, education, skills and projects use plain punctuation', async () => {
    for (const name of ['martialExperience', 'education', 'skills', 'projects', 'contact']) {
      const module = await import(`../src/data/${name}`);
      expect(JSON.stringify(module)).not.toMatch(/[—–]/);
    }
  });
});

describe('QR modal follows the system', () => {
  test('square, flat and drawn with tokens', () => {
    const css = read('src/components/tul/QRModal.astro').split('<style>')[1];
    expect(css).not.toMatch(/box-shadow|rgba\(|border-radius: [1-9]|#[0-9a-f]{6}/i);
  });
});

import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { principlesData } from '../src/data/principles';
import { projectsContent } from '../src/data/projects';
import { ui } from '../src/i18n/ui';

// From the black belt to the footer, without 3D: threshold, five principle scrolls, the project wall,
// the NodoFit case (with the copy the site already published) and the close behind a sliding door.
// Unconfirmed content says so.

const read = (p: string) => readFileSync(p, 'utf8');
const langs = ['es', 'en', 'pt'] as const;
const PAGES = { es: 'dist/index.html', en: 'dist/en/index.html', pt: 'dist/pt/index.html' };
const builtTest = existsSync(PAGES.es) ? test : test.skip;
const section = (page: string, id: string) => {
  const from = page.indexOf(`id="${id}"`);
  return page.slice(from, page.indexOf('</section>', from));
};
const count = (html: string, needle: string) => html.split(needle).length - 1;

describe('the dojang stops', () => {
  for (const lang of langs) {
    const strings = ui[lang] as Record<string, string>;

    builtTest(`${lang}: the threshold names the step from student to master`, () => {
      expect(section(read(PAGES[lang]), 'primer-dan')).toContain(strings['tul.dojang.threshold']);
    });

    builtTest(`${lang}: five scrolls, each tenet with its approved work line`, () => {
      const html = section(read(PAGES[lang]), 'primer-dan');
      expect(count(html, 'data-scroll=')).toBe(5);
      for (const p of principlesData[lang].items) {
        expect(html).toContain(p.name);
        expect(html).toContain(p.work);
      }
    });
  }

  test('the Spanish lines are the approved ones, word for word', () => {
    expect(principlesData.es.items.map((p) => p.work)).toEqual([
      'Respeto: escucho a usuarios y equipos antes de escribir código',
      'Compromiso: cumplo lo que prometo',
      'Termino cada entrega aunque el problema se complique',
      'Puntualidad: llego a horario y entrego en fecha',
      'Profesionalismo bajo presión'
    ]);
  });

  builtTest('nothing on the landing is waiting to be confirmed', () => {
    for (const lang of langs) expect(read(PAGES[lang])).not.toMatch(/Por confirmar|To be confirmed|A confirmar/);
  });
});

describe('the NodoFit case is a manga page', () => {
  for (const lang of langs) {
    const strings = ui[lang] as Record<string, string>;
    const p = projectsContent[lang].find((x) => x.id === 'nodofit')!;

    builtTest(`${lang}: it sits between the wall and the close`, () => {
      const html = read(PAGES[lang]);
      expect(html.indexOf('id="primer-dan"')).toBeLessThan(html.indexOf('id="caso-nodofit"'));
      expect(html.indexOf('id="caso-nodofit"')).toBeLessThan(html.indexOf('id="contacto"'));
    });

    builtTest(`${lang}: problem, system and result, then the link`, () => {
      const html = section(read(PAGES[lang]), 'caso-nodofit');
      const order = [
        strings['tul.black.case.problem'], p.problem,
        strings['tul.black.case.system'], p.solution,
        strings['tul.black.case.result'], strings['tul.black.line.nodofit'],
        `href="${p.url}"`
      ];
      let at = -1;
      for (const text of order) {
        const next = html.indexOf(text, at + 1);
        expect(next).toBeGreaterThan(at);
        at = next;
      }
    });

    builtTest(`${lang}: no stack panel until the stack is confirmed`, () => {
      const html = section(read(PAGES[lang]), 'caso-nodofit');
      expect(html).not.toContain(strings['tul.black.case.stack']);
      expect(html).not.toContain(p.tech.join(' · '));
    });
  }
});

describe('the close is behind a sliding door', () => {
  const ky = () => read('src/components/tul/KyongYe.astro');

  for (const lang of langs) {
    builtTest(`${lang}: two paper leaves, decoration only, and the email once`, () => {
      const html = section(read(PAGES[lang]), 'contacto');
      expect(count(html, 'data-leaf=')).toBe(2);
      expect(html).toMatch(/<div class="ky__door" aria-hidden="true"/);
      expect(count(html, 'href="mailto:')).toBe(1);
    });
  }

  test('without script or with reduced motion the door is simply not there', () => {
    expect(ky()).toMatch(/\.ky__door \{[^}]*display: none;/);
    expect(ky()).toMatch(/@media \(prefers-reduced-motion: no-preference\) \{\s*:global\(html\.js\) \.ky__door \{\s*display: grid;/);
  });

  test('keyboard focus inside the close opens it at once', () => {
    expect(ky()).toMatch(/\.ky:focus-within \.ky__door[^{]*\{\s*display: none;/);
  });

  test('it follows the scroll the engine already writes', () => {
    expect(ky()).toMatch(/<section[^>]*?data-tul-scene[^>]*?data-scene-span="enter"/s);
  });
});

describe('the stops fit their screens', () => {
  const bw = () => read('src/components/tul/BlackBeltWork.astro');

  test('the threshold text stays inside the door posts, below the lintel', () => {
    expect(bw()).toMatch(/--post: clamp\(0\.5rem, 6vw, 7rem\);/);
    expect(bw()).toMatch(/padding: var\(--space-xl\) calc\(var\(--post\) \+ var\(--space-2xs\)\);/);
  });

  test('a principle never breaks mid-word', () => {
    expect(bw()).not.toContain('overflow-wrap: anywhere');
    expect(bw()).toMatch(/\.bw__tenet \{\s*font-size: var\(--step-1\);/);
  });
});

describe('phone feedback', () => {
  test('the hero book paints with the paper ink even when it boots on the black field', () => {
    const tokens = read('src/styles/tul/tokens.css');
    for (const name of ['ink', 'ink-soft']) {
      const page = tokens.match(new RegExp(`--${name}: (#[0-9a-f]{6});`))![1];
      expect(tokens).toContain(`--${name}-paper: ${page};`);
    }
    const scene = read('src/scripts/heroBookScene.ts');
    expect(scene).toContain("ink: v('--ink-paper'");
    expect(scene).toContain("inkSoft: v('--ink-soft-paper'");
  });

  test('the door is fully open while the close is still arriving', () => {
    expect(read('src/components/tul/KyongYe.astro')).toContain('--open: clamp(0, (var(--p, 0) - 0.08) / 0.27, 1);');
  });

  test('the threshold door has a sill, so the frame closes', () => {
    expect(read('src/components/tul/BlackBeltWork.astro')).toMatch(/\.bw__gate \{[^}]*border-block: var\(--line-strong\) solid var\(--ink\);/);
  });
});

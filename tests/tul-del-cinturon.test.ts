import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { BELTS } from '../src/data/martialExperience';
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

    builtTest(`${lang}: the black belt opens with its skill, its grade line and the work values`, () => {
      const html = section(read(PAGES[lang]), 'primer-dan');
      expect(html).toContain(BELTS.negro.philosophicalTitle[lang]);
      expect(html).toContain(BELTS.negro.symbolism[lang].replaceAll("'", "&#39;"));
      expect(html).toContain(strings['tul.black.values']);
    });

    builtTest(`${lang}: five steps of one belt, each with its tenet and approved line`, () => {
      const html = section(read(PAGES[lang]), 'primer-dan');
      expect(count(html, 'data-step=')).toBe(5);
      for (const part of ['band', 'a', 'b', 'knot']) expect(count(html, `data-tie="${part}"`)).toBe(1);
      for (const p of principlesData[lang].items) {
        expect(html).toContain(p.name);
        expect(html).toContain(p.work);
      }
    });
  }

  test('the Spanish copy is the approved one, word for word', () => {
    expect(principlesData.es.items.map((p) => p.work)).toEqual([
      'Escucho primero. Relevo el proceso con quienes lo operan (directivos, equipo y usuarios) antes de proponer una solución, para construir algo que se use.',
      'Digo con claridad qué está listo, qué está probado y qué falta. Presento solo sistemas que diseñé y verifiqué, y aviso los riesgos a tiempo.',
      'Ante un error difícil de reproducir o requisitos en conflicto, divido el problema, descarto causas una por una y sigo hasta resolverlo y dejarlo documentado.',
      'Ante una urgencia priorizo: qué falló, a quién afecta y qué se resuelve ahora. Elijo la solución más simple que funciona y dejo las decisiones críticas en manos de una persona.',
      'Ante una caída de servicio o un plazo ajustado, mantengo el foco, restablezco el servicio y después corrijo la causa para que no se repita. Pasé de la administración pública al software, y hoy entiendo tanto el trámite como el sistema.'
    ]);
  });

  test('every tenet has its own sound effect, none repeated within or across languages of one page', () => {
    for (const lang of langs) {
      const sfx = principlesData[lang].items.map((p) => p.sfx);
      expect(new Set(sfx).size).toBe(5);
      const ui_ = ui[lang] as Record<string, string>;
      const all = [...sfx, ui_['tul.sfx.production'], ui_['tul.sfx.case'], ui_['tul.sfx.close'], ui_['tul.hero.sfx'], ui_['tul.belt.sfx']];
      expect(all.every(Boolean)).toBe(true);
      expect(new Set(all).size).toBe(all.length);
    }
  });

  test('the belt is tied when nothing drives it (no JS, reduced motion)', () => {
    const tying = read('src/components/tul/BeltTying.astro');
    expect(tying).toContain('data-tul-scene');
    expect(tying).toContain('strapsAt(4)');
    expect(read('src/scripts/beltTie.ts')).toContain('(prefers-reduced-motion: reduce)');
    expect(tying).toMatch(/prefers-reduced-motion: no-preference\) \{[\s\S]*position: sticky;/);
    // The text never fades (the panel's decorative screentone corner may).
    expect(tying).not.toMatch(/\.bt__(step|name|line)(?!::)[^{]*\{[^}]*opacity/);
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

  test('it follows the scroll the engine already writes, over the pinned track (not the entry span)', () => {
    expect(ky()).toMatch(/<section[^>]*?data-tul-scene/s);
    expect(ky()).not.toMatch(/data-scene-span=/);
  });
});

describe('the stops fit their screens', () => {
  const bw = () => read('src/components/tul/BlackBeltWork.astro');

  test('the threshold text stays inside the door posts, below the lintel', () => {
    expect(bw()).toMatch(/--post: clamp\(0\.5rem, 6vw, 7rem\);/);
    expect(bw()).toMatch(/padding: var\(--space-2xl\) calc\(var\(--post\) \+ var\(--space-2xs\)\);/);
  });

  test('a principle never breaks mid-word', () => {
    expect(bw()).not.toContain('overflow-wrap: anywhere');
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

  test('the door is pinned shut first, then it parts with the scroll of the tall track', () => {
    expect(read('src/components/tul/KyongYe.astro')).toContain('--open: clamp(0, (var(--p, 0) - 0.1) / 0.75, 1);');
  });

  test('the leaves are paper edge to edge on the black field, so the door reads against it', () => {
    // A dark edge (--ink-paper) melts into the black field: the frame has to be paper too.
    const ky = read('src/components/tul/KyongYe.astro');
    expect(ky).toMatch(/\.ky__leaf \{[^}]*background-color: var\(--field-paper\);[^}]*border: var\(--line-strong\) solid var\(--field-paper\);/);
    expect(read('src/styles/tul/tokens.css')).toMatch(/--field-paper: #f3f8fd;/);
  });

  test('the threshold door has a sill, so the frame closes', () => {
    expect(read('src/components/tul/BlackBeltWork.astro')).toMatch(/\.bw__gate \{[^}]*border-block: var\(--line-strong\) solid var\(--ink\);/);
  });
});

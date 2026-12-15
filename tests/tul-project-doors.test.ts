import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { martialExperienceData } from '../src/data/martialExperience';
import { projectsContent } from '../src/data/projects';
import { ui } from '../src/i18n/ui';

// The black belt stands alone on a full screen, and the projects are three doors to their live sites:
// NodoFit leads (told as a case, see tul-nodofit-case), NodoSur and Satori Dojo share the second row.

const read = (p: string) => readFileSync(p, 'utf8');
const langs = ['es', 'en', 'pt'] as const;
const PAGES = { es: 'dist/index.html', en: 'dist/en/index.html', pt: 'dist/pt/index.html' };
const URLS: Record<string, string> = {
  nodofit: 'https://nodofit.com.ar',
  nodosur: 'https://nodosur.dev'
};
const builtTest = existsSync(PAGES.es) ? test : test.skip;
const section = (page: string) => {
  const from = page.indexOf('id="primer-dan"');
  return page.slice(from, page.indexOf('</section>', from));
};

describe('Don Pizza is gone from the site', () => {
  for (const lang of langs) {
    test(`${lang}: no project and no mention in the career text`, () => {
      expect(projectsContent[lang].map((p) => p.id)).not.toContain('donpizza');
      expect(JSON.stringify(martialExperienceData[lang])).not.toMatch(/don ?pizza/i);
    });
  }

  builtTest('no built page names it', () => {
    for (const page of [...Object.values(PAGES), 'dist/cv/index.html']) expect(read(page)).not.toMatch(/don ?pizza/i);
  });
});

describe('the projects are three doors', () => {
  for (const lang of langs) {
    builtTest(`${lang}: NodoFit first, then NodoSur and Satori, the live ones linked`, () => {
      const html = section(read(PAGES[lang]));
      const ids = [...html.matchAll(/data-project="([^"]+)"/g)].map((m) => m[1]);
      expect(ids).toEqual(['nodofit', 'nodosur', 'satori']);
      // The lead case says its line once, in the case just below.
      for (const id of ids.filter((x) => x !== 'nodofit')) {
        const line = (ui[lang] as Record<string, string>)[`tul.black.line.${id}`];
        expect(line.length).toBeGreaterThan(0);
        expect(html).toContain(line);
      }
      for (const id of Object.keys(URLS)) {
        expect(html).toContain(`href="${URLS[id]}" target="_blank" rel="noopener noreferrer"`);
        expect(html).toContain(URLS[id].replace('https://', ''));
      }
      expect([...html.matchAll(/<a /g)].length).toBe(2);
      expect(html).toContain(projectsContent[lang].find((p) => p.id === 'satori')!.badge);
    });

    builtTest(`${lang}: no diagrams`, () => {
      const html = section(read(PAGES[lang]));
      for (const gone of ['lf__svg', 'data-project-flow']) expect(html).not.toContain(gone);
    });
  }

  test('NodoFit spans both columns from 48rem', () => {
    const css = read('src/components/tul/BlackBeltWork.astro');
    expect(css).toMatch(/@media \(min-width: 48rem\) \{[\s\S]*\.bw__doors \{\s*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/);
    expect(css).toMatch(/\.bw__door--lead \{\s*grid-column: 1 \/ -1;/);
  });
});

// The Satori Dojo deployment no longer exists: the pilot is told, not linked.
describe('the Satori Dojo pilot has no link', () => {
  builtTest('neither the home pages nor the cv pages point to the dead address', () => {
    for (const page of [...Object.values(PAGES), 'dist/cv/index.html', 'dist/en/cv/index.html', 'dist/pt/cv/index.html']) {
      expect(read(page)).not.toContain('satoridojo');
      expect(read(page)).toContain('Satori Dojo');
    }
  });
});

describe('the black belt stands alone', () => {
  test('its title box takes a whole screen with the threshold in the middle', () => {
    const css = read('src/components/tul/BlackBeltWork.astro');
    const head = [...css.matchAll(/\.bw__head \{[^}]*\}/g)].map((m) => m[0]).join('');
    expect(head).toContain('padding:');
    expect(head).toContain('min-height: 100svh');
    expect(head).toContain('align-content: center');
  });

  for (const lang of langs) {
    builtTest(`${lang}: the belt names the section and the projects get their own heading`, () => {
      const html = section(read(PAGES[lang]));
      const title = (ui[lang] as Record<string, string>)['tul.black.title'];
      expect(html).toMatch(/<h2[^>]*id="bw-title"/);
      expect(html).toMatch(new RegExp(`<h3[^>]*class="[^"]*bw__sub[^"]*"[^>]*>${title}<`));
    });
  }
});

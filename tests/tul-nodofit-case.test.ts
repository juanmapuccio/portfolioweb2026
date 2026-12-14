import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { projectsContent } from '../src/data/projects';
import { ui } from '../src/i18n/ui';

// The NodoFit door in the black belt section reads as a case: problem, system, stack, result.
// The texts were confirmed with Juan against the product repository.

const langs = ['es', 'en', 'pt'] as const;
const PAGES = { es: 'dist/index.html', en: 'dist/en/index.html', pt: 'dist/pt/index.html' };
const PARTS = ['problem', 'system', 'stack', 'result'] as const;
const builtTest = existsSync(PAGES.es) ? test : test.skip;
const nodofit = (lang: (typeof langs)[number]) => projectsContent[lang].find((p) => p.id === 'nodofit')!;
const door = (page: string, id: string) => {
  const from = page.indexOf(`data-project="${id}"`);
  return page.slice(from, page.indexOf('</li>', from));
};

describe('NodoFit is told as a case', () => {
  for (const lang of langs) {
    test(`${lang}: the stack and architecture name what the product runs on`, () => {
      const p = nodofit(lang);
      for (const tool of ['Next.js', 'PostgreSQL', 'Supabase', 'Drizzle', 'Better-Auth', 'Tailwind', 'Coolify']) expect(p.tech).toContain(tool);
      expect(p.architecture).toMatch(/Coolify[\s\S]*GitHub[\s\S]*Sentry/);
    });

    builtTest(`${lang}: the door shows problem, system, stack and result, in that order`, () => {
      const html = door(readFileSync(PAGES[lang], 'utf8'), 'nodofit');
      const p = nodofit(lang);
      const strings = ui[lang] as Record<string, string>;
      const values = { problem: p.problem, system: p.solution, stack: p.tech.join(' · '), result: strings['tul.black.line.nodofit'] };
      let at = -1;
      for (const part of PARTS) {
        for (const text of [strings[`tul.black.case.${part}`], values[part]]) {
          const next = html.indexOf(text, at + 1);
          expect(next).toBeGreaterThan(at);
          at = next;
        }
      }
      expect(html).toContain(p.architecture!);
    });

    builtTest(`${lang}: the other projects stay short`, () => {
      const page = readFileSync(PAGES[lang], 'utf8');
      for (const id of ['nodosur', 'satori']) expect(door(page, id)).not.toContain('bw__case');
    });
  }
});

test('the speed lines stay in the title band and never cross the case', () => {
  expect(readFileSync('src/components/tul/BlackBeltWork.astro', 'utf8')).toMatch(/\.bw__fx \{\s*position: absolute;\s*inset: 0 0 auto;\s*height: 12rem;/);
});

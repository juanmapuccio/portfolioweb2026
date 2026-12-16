import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { contactData } from '../src/data/contact';
import { BELTS, martialExperienceData } from '../src/data/martialExperience';
import { ui } from '../src/i18n/ui';

const read = (p: string) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const LANGS = ['es', 'en', 'pt'] as const;

// Copy approved by Juan on 2026-12-16 for recruiters: a grade scale on the balloon, a soft skill under the belt name.
const BELT_COPY = {
  blanco: {
    skill: { es: 'Pensamiento lógico', en: 'Logical thinking', pt: 'Raciocínio lógico' },
    balloon: { es: 'Aprendiz: el inicio del camino.', en: 'Apprentice: the beginning of the path.', pt: 'Aprendiz: o início do caminho.' }
  },
  amarillo: {
    skill: { es: 'Escucha y negociación', en: 'Listening and negotiation', pt: 'Escuta e negociação' },
    balloon: { es: 'Iniciado: el trato con las personas.', en: 'Initiate: working with people.', pt: 'Iniciado: o trato com as pessoas.' }
  },
  verde: {
    skill: { es: 'Rigor y responsabilidad', en: 'Rigor and responsibility', pt: 'Rigor e responsabilidade' },
    balloon: { es: 'Practicante: constancia bajo normativa.', en: 'Practitioner: consistency under strict regulations.', pt: 'Praticante: constância sob normas rigorosas.' }
  },
  azul: {
    skill: { es: 'Adaptación y autoformación', en: 'Adaptability and self-learning', pt: 'Adaptação e autoformação' },
    balloon: { es: 'Avanzado: reinventarse con método.', en: 'Advanced: reinventing myself with method.', pt: 'Avançado: reinventar-se com método.' }
  },
  rojo: {
    skill: { es: 'Mejora de procesos', en: 'Process improvement', pt: 'Melhoria de processos' },
    balloon: { es: 'Especialista: resolver lo repetitivo.', en: 'Specialist: solving the repetitive.', pt: 'Especialista: resolver o repetitivo.' }
  },
  negro: {
    skill: { es: 'Conciencia y cultura de trabajo', en: 'Self-awareness and work culture', pt: 'Consciência e cultura de trabalho' },
    balloon: {
      es: 'Profesional: no es saberlo todo, es conocer mis herramientas y usarlas bien.',
      en: "Professional: it isn't knowing everything, it's knowing my tools and using them well.",
      pt: 'Profissional: não é saber tudo, é conhecer minhas ferramentas e usá-las bem.'
    }
  }
} as const;

describe('belt copy for recruiters', () => {
  for (const [key, copy] of Object.entries(BELT_COPY)) {
    for (const lang of LANGS) {
      test(`${key} ${lang}: the skill under the name and the grade in the balloon`, () => {
        const belt = BELTS[key as keyof typeof BELTS];
        expect(belt.philosophicalTitle[lang]).toBe(copy.skill[lang]);
        expect(belt.symbolism[lang]).toBe(copy.balloon[lang]);
      });
    }
  }

  test('the old naive mottos are gone', () => {
    expect(read('src/data/martialExperience.ts')).not.toMatch(/Inocencia|Innocence|Inocência|saber cuándo frenar|no longer needing to prove/);
  });

  const values = {
    es: 'respeto, profesionalismo, puntualidad, trato cordial, predisposición y actitud proactiva.',
    en: 'respect, professionalism, punctuality, courtesy, willingness and a proactive attitude.',
    pt: 'respeito, profissionalismo, pontualidade, cordialidade, disposição e atitude proativa.'
  };
  for (const lang of LANGS) {
    test(`${lang}: the black belt closing ends on the work values`, () => {
      const black = martialExperienceData[lang].stages.find((s) => s.beltKey === 'negro');
      expect(black?.closing ?? "").toEndWith(values[lang]);
    });
  }
});

describe('the black belt header shows the approved copy', () => {
  const values = {
    es: 'Respeto, profesionalismo, puntualidad, trato cordial, predisposición y actitud proactiva.',
    en: 'Respect, professionalism, punctuality, courtesy, willingness and a proactive attitude.',
    pt: 'Respeito, profissionalismo, pontualidade, cordialidade, disposição e atitude proativa.'
  };
  for (const lang of LANGS) {
    test(`${lang}: the work values line`, () => {
      expect<string>(ui[lang]['tul.black.values']).toBe(values[lang]);
    });
  }

  test('the header reads the skill, the grade line and the values, not the old entry', () => {
    const bw = read('src/components/tul/BlackBeltWork.astro');
    expect(bw).toContain('<p class="bw__motto">{BELTS.negro.philosophicalTitle[lang]}</p>');
    expect(bw).toContain('<p class="bw__entry">{BELTS.negro.symbolism[lang]}</p>');
    expect(bw).toContain("<p class=\"bw__values\">{t('tul.black.values')}</p>");
    expect(read('src/data/principles.ts')).not.toContain('entry:');
  });
});

describe('close and availability copy for recruiters', () => {
  const title = { es: 'Coordinemos una entrevista.', en: "Let's schedule an interview.", pt: 'Vamos marcar uma entrevista.' };
  const subtitle = {
    es: 'Detecto tareas repetitivas y las convierto en sistemas que reducen tiempos y costos en la operación diaria.',
    en: 'I spot repetitive tasks and turn them into systems that cut time and costs in daily operations.',
    pt: 'Identifico tarefas repetitivas e as transformo em sistemas que reduzem tempo e custos na operação diária.'
  };
  const availability = {
    es: 'Además de NodoSur y NodoFit, tengo disponibilidad full time o part time, presencial, remoto o híbrido, y movilidad propia.',
    en: 'Alongside NodoSur and NodoFit, I am available full time or part time, on-site, remote or hybrid, and have my own transportation.',
    pt: 'Além da NodoSur e do NodoFit, tenho disponibilidade em tempo integral ou meio período, presencial, remoto ou híbrido, e transporte próprio.'
  };
  const hero = {
    es: 'Disponible full time o part time · Rosario',
    en: 'Available full time or part time · Rosario',
    pt: 'Disponível em tempo integral ou meio período · Rosário'
  };
  for (const lang of LANGS) {
    test(`${lang}: close title, subtitle, availability and hero line`, () => {
      expect(contactData[lang].title).toBe(title[lang]);
      expect(contactData[lang].subtitle).toBe(subtitle[lang]);
      expect(contactData[lang].availability).toBe(availability[lang]);
      expect<string>(ui[lang]['tul.hero.availability']).toBe(hero[lang]);
    });
  }

  test('the close shows its own availability line, the hero keeps the short one', () => {
    const close = read('src/components/tul/KyongYe.astro');
    expect(close).toContain('<p class="ky__avail">{content.availability}</p>');
    expect(close).not.toContain("t('tul.hero.availability')");
    expect(read('src/components/tul/HeroJoonbi.astro')).toContain("t('tul.hero.availability')");
  });
});

describe('the longer close still fits its pinned screen', () => {
  // With only a min-height the panel row took its full max and the new copy pushed the channels
  // past a 390 x 844 screen. The stage takes the pin's height, so the panel row gives way first.
  test('the pinned stage takes the pin height', () => {
    const css = read('src/components/tul/KyongYe.astro');
    expect(css).toMatch(/:global\(html\.js\) \.ky__pin \{[^}]*height: 100svh;[^}]*\}\s*(?:\/\*[^*]*\*\/\s*)?:global\(html\.js\) \.ky__stage \{\s*height: 100%;\s*\}/);
  });

  test('a shrunk panel scales its belt to the room left and never cuts its caption', () => {
    const css = read('src/components/tul/KyongYe.astro');
    expect(css).toContain('container-type: size;');
    expect(css).toContain('calc((100cqh - 8rem) * 1.36)');
    expect(css).toMatch(/@container \(max-height: 12rem\) \{[^@]*\.ky__cap \{\s*display: none;/);
  });
});

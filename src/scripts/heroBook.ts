// The hero's manga book: a WebGL book whose pages turn with the scroll (down turns forward, up turns back).
// This file only decides whether the book runs; the scene itself (heroBookScene.ts) is loaded on demand.
// The portrait stays as the fallback: no script, reduced motion, no WebGL or any error leave it in place.

export type HeroBookBelt = 'blanco' | 'amarillo' | 'verde' | 'azul' | 'rojo' | 'negro';

export interface HeroBookPage {
  key: HeroBookBelt;
  gup: string;
  belt: string;
  years: string;
  title: string;
}

export interface HeroBookData {
  nameLines: string[];
  role: string;
  sfx: string;
  pages: HeroBookPage[];
}

const BELT_KEYS: readonly HeroBookBelt[] = ['blanco', 'amarillo', 'verde', 'azul', 'rojo', 'negro'];

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === 'string');
}

function isPage(v: unknown): v is HeroBookPage {
  if (typeof v !== 'object' || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.key === 'string' &&
    (BELT_KEYS as readonly string[]).includes(o.key) &&
    typeof o.gup === 'string' &&
    typeof o.belt === 'string' &&
    typeof o.years === 'string' &&
    typeof o.title === 'string'
  );
}

function parseData(raw: string): HeroBookData {
  const v: unknown = JSON.parse(raw);
  if (typeof v !== 'object' || v === null) throw new Error('book data is not an object');
  const o = v as Record<string, unknown>;
  if (!isStringArray(o.nameLines) || typeof o.role !== 'string') throw new Error('book data: missing name or role');
  if (typeof o.sfx !== 'string') throw new Error('book data: missing sfx');
  if (!Array.isArray(o.pages) || o.pages.length !== BELT_KEYS.length || !o.pages.every(isPage)) {
    throw new Error('book data: expected one page per belt');
  }
  return { nameLines: o.nameLines, role: o.role, sfx: o.sfx, pages: o.pages };
}

export function bootHeroBook(): void {
  const root = document.documentElement;
  if (!root.classList.contains('js')) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Low-power devices (TulLayout.astro) keep the portrait: no WebGL. Capable phones get the book.
  if (root.classList.contains('low-power')) return;

  const hero = document.querySelector<HTMLElement>('section.hero[data-hero-book]');
  const canvas = hero?.querySelector<HTMLCanvasElement>('.hero__book canvas');
  if (!hero || !canvas) return;

  let data: HeroBookData;
  try {
    data = parseData(hero.dataset.heroBook ?? '');
  } catch (err) {
    console.error('[hero-book] invalid data, keeping the portrait', err);
    return;
  }

  const attrs: WebGLContextAttributes = { alpha: true, antialias: true, premultipliedAlpha: true, depth: true };
  const gl = canvas.getContext('webgl2', attrs) ?? canvas.getContext('webgl', attrs);
  if (!gl) return;

  // Pin the hero only now that the book can run; a failure below takes the pin away again.
  root.classList.add('hero-book');

  import('./heroBookScene')
    .then(({ createHeroBook }) => createHeroBook({ hero, canvas, gl, data }))
    .catch((err: unknown) => {
      console.error('[hero-book] the book could not start, keeping the portrait', err);
      root.classList.remove('hero-book', 'hero-book-on');
    });
}

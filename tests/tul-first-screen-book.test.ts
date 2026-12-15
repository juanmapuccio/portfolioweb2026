import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(p, 'utf8');

describe('first screen and the book on a phone and a tablet', () => {
  test('the stacked portrait is as big as the room under the copy, so the whole photo stays on screen', () => {
    const hero = read('src/components/tul/HeroJoonbi.astro');
    expect(hero).toContain("hero.style.setProperty('--plate-room'");
    expect(hero).toMatch(/width: min\(100% - var\(--gutter\) \* 2, max\(10rem, var\(--plate-room,/);
  });

  test('the book paints its pages one per task, so no single task blocks the page while it loads', () => {
    const scene = read('src/scripts/heroBookScene.ts');
    expect(scene).toContain('const nextTask = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));');
    expect(scene).toMatch(/for \(const paint of painters\(data, pal, portrait, scale\)\) \{\s*await nextTask\(\);/);
    expect(scene).not.toMatch(/const textures = painters\(/);
  });
});

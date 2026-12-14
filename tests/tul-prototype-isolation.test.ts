import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// The throwaway dojang prototype (and its Three.js) stays out of the site's build and of the deploy.

const read = (p: string) => readFileSync(p, 'utf8');
const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]));
const builtTest = existsSync('dist/index.html') ? test : test.skip;

describe('the prototype never ships', () => {
  test('the deploy does not even upload it', () => {
    expect(read('.vercelignore')).toMatch(/^prototypes\/?$/m);
  });

  test('the site neither depends on it nor on three', () => {
    for (const file of ['package.json', 'package-lock.json', 'bun.lock']) expect(read(file)).not.toMatch(/node_modules\/three|"three"/);
    for (const file of files('src')) expect(read(file)).not.toMatch(/prototypes\/|from 'three|from "three/);
  });

  builtTest('nothing of it is in the build output', () => {
    for (const file of files('dist').filter((f) => /\.(html|js|css)$/.test(f))) {
      expect(read(file)).not.toMatch(/MeshToonMaterial|WebGLRenderer\)|three\.js|dojang-fps|Medir FPS/);
    }
  });
});

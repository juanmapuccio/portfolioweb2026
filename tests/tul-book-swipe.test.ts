import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { follow, FOLLOW_DESKTOP, FOLLOW_TOUCH } from '../src/scripts/follow';

// On a phone one quick swipe used to turn a whole page: the run was short and the book chased the finger.

const read = (p: string) => readFileSync(p, 'utf8');
const frames = (profile: typeof FOLLOW_TOUCH, target: number, ms: number) => {
  let at = 0;
  for (let t = 0; t < ms; t += 16.7) at = follow(at, target, 16.7, profile);
  return at;
};

describe('the hero book follows a swipe calmly on phones', () => {
  test('a fling cannot outrun the speed limit', () => {
    expect(frames(FOLLOW_TOUCH, 1, 500)).toBeLessThanOrEqual(0.21);
    expect(frames(FOLLOW_TOUCH, 1, 500)).toBeGreaterThan(0.1);
  });

  test('it still arrives, exactly, in both directions', () => {
    expect(frames(FOLLOW_TOUCH, 1, 6000)).toBe(1);
    let at = 1;
    for (let i = 0; i < 400; i++) at = follow(at, 0.3, 16.7, FOLLOW_TOUCH);
    expect(at).toBe(0.3);
  });

  test('desktop keeps the wheel response it had', () => {
    expect(Math.abs(follow(0, 1, 16.7, FOLLOW_DESKTOP) - 0.18)).toBeLessThan(0.00001);
  });

  test('the pinned run gives each of the four movements about 45svh', () => {
    expect(read('src/components/tul/HeroJoonbi.astro')).toContain('height: 280svh');
  });

  test('the scene picks the profile by layout', () => {
    expect(read('src/scripts/heroBookScene.ts')).toContain('stacked.matches ? FOLLOW_TOUCH : FOLLOW_DESKTOP');
  });
});

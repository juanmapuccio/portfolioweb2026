// The geometry of the belt that ties itself: five poses and a continuous path between them.
import { describe, expect, test } from 'bun:test';
import { knotAmount, stageAt, strapsAt } from '../src/components/tul/beltTie';

describe('stageAt', () => {
  test('runs from the first pose to the last and never goes back', () => {
    expect(stageAt(0)).toBe(0);
    expect(stageAt(1)).toBe(4);
    let last = 0;
    for (let i = 0; i <= 1000; i++) {
      const s = stageAt(i / 1000);
      expect(s).toBeGreaterThanOrEqual(last);
      last = s;
    }
  });
});

describe('strapsAt', () => {
  const flat = (s: number) => [...strapsAt(s).a, ...strapsAt(s).b];

  test('moves without jumps through the whole scroll', () => {
    let prev = flat(stageAt(0));
    for (let i = 1; i <= 1000; i++) {
      const next = flat(stageAt(i / 1000));
      next.forEach((v, k) => expect(Math.abs(v - prev[k])).toBeLessThan(6));
      prev = next;
    }
  });

  test('ends with the two tails hanging apart below the knot', () => {
    const { a, b } = strapsAt(4);
    expect(a[6]).toBeLessThan(a[0]);
    expect(b[6]).toBeGreaterThan(b[0]);
    expect(a[7]).toBeGreaterThan(a[1] + 100);
    expect(b[7]).toBeGreaterThan(b[1] + 100);
  });

  test('the knot shows only once the ends are wrapped', () => {
    expect(knotAmount(2)).toBe(0);
    expect(knotAmount(3)).toBe(1);
    expect(knotAmount(4)).toBe(1);
  });
});

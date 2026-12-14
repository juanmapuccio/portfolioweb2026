import { describe, expect, test } from 'bun:test';
import { RETURN_FORM, TUL_CHAPTERS } from '../src/data/tuls';
import { pointAt, routeOf } from '../src/data/tulRoute';

const FORMS = [...Object.values(TUL_CHAPTERS).flatMap((c) => c.forms), RETURN_FORM];
const close = (a: number, b: number, eps = 1e-9) => expect(Math.abs(a - b)).toBeLessThan(eps);

describe('route math shared with the 3D scene', () => {

  test('pointAt walks the polyline by length and clamps its ends', () => {
    const route = routeOf([[0, 0], [10, 0], [10, 10]]);
    expect(route.total).toBe(20);
    expect(pointAt(route, 0)).toEqual([0, 0]);
    expect(pointAt(route, 0.25)).toEqual([5, 0]);
    expect(pointAt(route, 0.75)).toEqual([10, 5]);
    expect(pointAt(route, 1)).toEqual([10, 10]);
    expect(pointAt(route, 2)).toEqual([10, 10]);
    expect(pointAt(route, -1)).toEqual([0, 0]);
    expect(pointAt(routeOf([]), 0.5)).toEqual([0, 0]);
  });
});

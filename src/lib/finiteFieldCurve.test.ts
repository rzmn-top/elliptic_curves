import { describe, expect, it } from 'vitest';
import {
  enumerateFiniteFieldCurvePoints,
  getFiniteFieldDiscriminantValue,
  getMultiplicativeInverse,
  isSingularFiniteFieldCurve,
  normalizeModulo
} from './finiteFieldCurve';

describe('finite field curve helpers', () => {
  it('normalizes negative residues', () => {
    expect(normalizeModulo(-5, 11)).toBe(6);
  });

  it('finds multiplicative inverses when they exist', () => {
    expect(getMultiplicativeInverse(3, 11)).toBe(4);
  });

  it('returns undefined when a residue has no inverse', () => {
    expect(getMultiplicativeInverse(2, 4)).toBeUndefined();
  });

  it('detects singular finite-field curves by modular discriminant', () => {
    expect(isSingularFiniteFieldCurve({ p: 29, a: 0, b: 0 })).toBe(true);
  });

  it('enumerates the example curve over F_19', () => {
    const params = { p: 19, a: -7, b: 10 };
    const points = enumerateFiniteFieldCurvePoints(params);

    expect(getFiniteFieldDiscriminantValue(params)).not.toBe(0);
    expect(points).toHaveLength(23);
    expect(points).toContainEqual({ x: 7, y: 0 });
    expect(points).toContainEqual({ x: 12, y: 1 });
    expect(points).toContainEqual({ x: 12, y: 18 });
  });

  it('enumerates the same example curve over the plotted prime fields', () => {
    expect(
      [19, 97, 127, 487].map((p) => ({
        p,
        count: enumerateFiniteFieldCurvePoints({ p, a: -7, b: 10 }).length
      }))
    ).toEqual([
      { p: 19, count: 23 },
      { p: 97, count: 81 },
      { p: 127, count: 132 },
      { p: 487, count: 473 }
    ]);
  });
});

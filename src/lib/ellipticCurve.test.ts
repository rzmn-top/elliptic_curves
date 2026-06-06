import { describe, expect, it } from 'vitest';
import {
  POINT_AT_INFINITY,
  addRealCurvePoints,
  evaluateCurveRightSide,
  getAdditionConstruction,
  isSingular,
  isPointAtInfinity,
  negatePoint,
  sampleRealCurve
} from './ellipticCurve';

describe('elliptic curve helpers', () => {
  it('detects singular curves when 4a^3 + 27b^2 equals zero', () => {
    expect(isSingular({ a: 0, b: 0 })).toBe(true);
    expect(isSingular({ a: -3, b: 2 })).toBe(true);
    expect(isSingular({ a: -1, b: 1 })).toBe(false);
  });

  it('does not sample real points where x^3 + ax + b is negative', () => {
    const segments = sampleRealCurve(
      { a: 0, b: -1 },
      { xMin: -0.5, xMax: 0.5, sampleCount: 51 }
    );

    expect(segments).toHaveLength(0);
    expect(evaluateCurveRightSide(0, { a: 0, b: -1 })).toBeLessThan(0);
  });

  it('returns symmetric upper and lower branches', () => {
    const segments = sampleRealCurve(
      { a: -1, b: 1 },
      { xMin: -4, xMax: 4, sampleCount: 401 }
    );
    const upperSegments = segments.filter((segment) => segment.branch === 'upper');
    const lowerSegments = segments.filter((segment) => segment.branch === 'lower');

    expect(upperSegments.length).toBeGreaterThan(0);
    expect(upperSegments).toHaveLength(lowerSegments.length);

    upperSegments.forEach((upperSegment, segmentIndex) => {
      const lowerSegment = lowerSegments[segmentIndex];

      expect(upperSegment.points).toHaveLength(lowerSegment.points.length);

      upperSegment.points.forEach((upperPoint, pointIndex) => {
        const lowerPoint = lowerSegment.points[pointIndex];

        expect(upperPoint.x).toBeCloseTo(lowerPoint.x, 10);
        expect(upperPoint.y + lowerPoint.y).toBeCloseTo(0, 10);
      });
    });
  });

  it('adds y=0 crossing points when the sampling grid misses a root', () => {
    const segments = sampleRealCurve(
      { a: -1, b: 1 },
      { xMin: -2.2, xMax: 2.2, sampleCount: 17 }
    );
    const sampledPoints = segments.flatMap((segment) => segment.points);

    expect(sampledPoints.some((point) => Math.abs(point.y) < 1e-12)).toBe(true);
  });

  it('adds the point at infinity as a neutral element', () => {
    const point = { x: 0, y: 1 };

    expect(addRealCurvePoints({ a: -1, b: 1 }, point, POINT_AT_INFINITY)).toEqual(point);
    expect(addRealCurvePoints({ a: -1, b: 1 }, POINT_AT_INFINITY, point)).toEqual(point);
  });

  it('returns the point at infinity for inverse points', () => {
    const point = { x: 0, y: 1 };
    const result = addRealCurvePoints({ a: -1, b: 1 }, point, negatePoint(point));

    expect(isPointAtInfinity(result)).toBe(true);
  });

  it('adds two distinct points on the demo curve', () => {
    const result = addRealCurvePoints({ a: -1, b: 1 }, { x: 0, y: 1 }, { x: 1, y: 1 });

    expect(isPointAtInfinity(result)).toBe(false);
    if (!isPointAtInfinity(result)) {
      expect(result.x).toBeCloseTo(-1, 10);
      expect(result.y).toBeCloseTo(-1, 10);
    }
  });

  it('doubles a point using the tangent on the demo curve', () => {
    const point = { x: 0, y: 1 };
    const result = addRealCurvePoints({ a: -1, b: 1 }, point, point);
    const construction = getAdditionConstruction({ a: -1, b: 1 }, point, point);

    expect(isPointAtInfinity(result)).toBe(false);
    expect(construction.line.kind).toBe('line');
    if (construction.line.kind === 'line') {
      expect(construction.line.slope).toBeCloseTo(-0.5, 10);
    }
    if (!isPointAtInfinity(result)) {
      expect(result.x).toBeCloseTo(0.25, 10);
      expect(result.y).toBeCloseTo(-0.875, 10);
    }
  });

  it('returns the point at infinity for a vertical tangent', () => {
    const point = { x: -1.324717957, y: 0 };
    const result = addRealCurvePoints({ a: -1, b: 1 }, point, point);

    expect(isPointAtInfinity(result)).toBe(true);
  });
});

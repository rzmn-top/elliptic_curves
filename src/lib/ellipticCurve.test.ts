import { describe, expect, it } from 'vitest';
import {
  evaluateCurveRightSide,
  isSingular,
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
});

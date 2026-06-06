export type CurveParams = {
  a: number;
  b: number;
};

export type CurvePoint = {
  x: number;
  y: number;
};

export type CurveBranch = 'upper' | 'lower';

export type CurveSegment = {
  branch: CurveBranch;
  points: CurvePoint[];
};

export type CurveSampleOptions = {
  xMin: number;
  xMax: number;
  sampleCount: number;
  epsilon?: number;
};

const DEFAULT_EPSILON = 1e-9;

export function getDiscriminantLikeValue({ a, b }: CurveParams): number {
  return 4 * a ** 3 + 27 * b ** 2;
}

export function isSingular(params: CurveParams, epsilon = DEFAULT_EPSILON): boolean {
  return Math.abs(getDiscriminantLikeValue(params)) <= epsilon;
}

export function evaluateCurveRightSide(x: number, { a, b }: CurveParams): number {
  return x ** 3 + a * x + b;
}

export function sampleRealCurve(params: CurveParams, options: CurveSampleOptions): CurveSegment[] {
  const { xMin, xMax, sampleCount, epsilon = DEFAULT_EPSILON } = options;

  if (!Number.isFinite(xMin) || !Number.isFinite(xMax) || xMax <= xMin) {
    throw new Error('sampleRealCurve expects xMax to be greater than xMin.');
  }

  if (!Number.isInteger(sampleCount) || sampleCount < 2) {
    throw new Error('sampleRealCurve expects sampleCount to be an integer greater than 1.');
  }

  const segments: CurveSegment[] = [];
  let upperPoints: CurvePoint[] = [];
  let lowerPoints: CurvePoint[] = [];

  const flushSegment = () => {
    if (upperPoints.length > 0) {
      segments.push({ branch: 'upper', points: upperPoints });
      segments.push({ branch: 'lower', points: lowerPoints });
      upperPoints = [];
      lowerPoints = [];
    }
  };

  for (let index = 0; index < sampleCount; index += 1) {
    const ratio = index / (sampleCount - 1);
    const x = xMin + ratio * (xMax - xMin);
    const rhs = evaluateCurveRightSide(x, params);

    if (rhs >= -epsilon) {
      const y = Math.sqrt(Math.max(0, rhs));
      upperPoints.push({ x, y });
      lowerPoints.push({ x, y: -y });
    } else {
      flushSegment();
    }
  }

  flushSegment();

  return segments;
}

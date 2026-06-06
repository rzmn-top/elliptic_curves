export type CurveParams = {
  a: number;
  b: number;
};

export type CurvePoint = {
  x: number;
  y: number;
};

export type CurveInfinityPoint = {
  kind: 'infinity';
};

export type CurveGroupPoint = CurvePoint | CurveInfinityPoint;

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

export type AdditionDemoMode = 'secant' | 'tangent' | 'vertical-opposite' | 'vertical-tangent';

export type AdditionLine =
  | {
      kind: 'line';
      slope: number;
      intercept: number;
    }
  | {
      kind: 'vertical';
      x: number;
    };

export type AdditionDemo = {
  mode?: AdditionDemoMode;
  title: string;
  description: string;
  formula: string;
  params: CurveParams;
  points: {
    p: CurvePoint;
    q?: CurvePoint;
    third?: CurvePoint;
    result: CurveGroupPoint;
  };
  line: AdditionLine;
};

const DEFAULT_EPSILON = 1e-9;
export const ADDITION_DEMO_PARAMS: CurveParams = { a: -1, b: 1 };
export const ADDITION_DEMO_ROOT_X = -1.324717957;
export const POINT_AT_INFINITY: CurveInfinityPoint = { kind: 'infinity' };

export function getDiscriminantLikeValue({ a, b }: CurveParams): number {
  return 4 * a ** 3 + 27 * b ** 2;
}

export function isSingular(params: CurveParams, epsilon = DEFAULT_EPSILON): boolean {
  return Math.abs(getDiscriminantLikeValue(params)) <= epsilon;
}

export function evaluateCurveRightSide(x: number, { a, b }: CurveParams): number {
  return x ** 3 + a * x + b;
}

export function isPointAtInfinity(point: CurveGroupPoint): point is CurveInfinityPoint {
  return 'kind' in point && point.kind === 'infinity';
}

export function negatePoint(point: CurveGroupPoint): CurveGroupPoint {
  if (isPointAtInfinity(point)) {
    return POINT_AT_INFINITY;
  }

  return {
    x: point.x,
    y: -point.y
  };
}

export function addRealCurvePoints(
  params: CurveParams,
  p: CurveGroupPoint,
  q: CurveGroupPoint,
  epsilon = DEFAULT_EPSILON
): CurveGroupPoint {
  if (isPointAtInfinity(p)) {
    return q;
  }

  if (isPointAtInfinity(q)) {
    return p;
  }

  const sameX = Math.abs(p.x - q.x) <= epsilon;
  const inverseY = Math.abs(p.y + q.y) <= epsilon;

  if (sameX && inverseY) {
    return POINT_AT_INFINITY;
  }

  const samePoint = sameX && Math.abs(p.y - q.y) <= epsilon;
  const slope = samePoint
    ? (3 * p.x ** 2 + params.a) / (2 * p.y)
    : (q.y - p.y) / (q.x - p.x);
  const x = slope ** 2 - p.x - q.x;
  const y = slope * (p.x - x) - p.y;

  return { x, y };
}

export function createPointOnRealCurve(params: CurveParams, x: number, sign: 1 | -1 = 1): CurvePoint {
  const y = Math.sqrt(Math.max(0, evaluateCurveRightSide(x, params)));

  return {
    x,
    y: y === 0 ? 0 : sign * y
  };
}

export function getAdditionConstruction(
  params: CurveParams,
  p: CurvePoint,
  q: CurvePoint,
  epsilon = DEFAULT_EPSILON
): AdditionDemo {
  const sameX = Math.abs(p.x - q.x) <= epsilon;
  const sameY = Math.abs(p.y - q.y) <= epsilon;
  const inverseY = Math.abs(p.y + q.y) <= epsilon;
  const samePoint = sameX && sameY;
  const result = addRealCurvePoints(params, p, q, epsilon);
  const third = isPointAtInfinity(result) ? undefined : (negatePoint(result) as CurvePoint);
  const line: AdditionLine =
    sameX && inverseY
      ? { kind: 'vertical', x: p.x }
      : (() => {
          const slope = samePoint
            ? (3 * p.x ** 2 + params.a) / (2 * p.y)
            : (q.y - p.y) / (q.x - p.x);

          return {
            kind: 'line',
            slope,
            intercept: p.y - slope * p.x
          };
        })();

  if (samePoint && Math.abs(p.y) <= epsilon) {
    return {
      title: 'P = Q, y = 0',
      description:
        'Касательная вертикальна: третьей конечной точки нет, ее роль играет бесконечно удаленная точка 0.',
      formula: '2P = 0',
      params,
      points: { p, q, result },
      line
    };
  }

  if (sameX && inverseY) {
    return {
      title: 'P + (-P)',
      description: 'Вертикальная прямая проходит через P и -P. Сумма равна точке 0.',
      formula: 'P + (-P) = 0',
      params,
      points: { p, q, result },
      line
    };
  }

  if (samePoint) {
    return {
      title: 'P = Q',
      description: 'Когда P и Q совпадают, вместо секущей берется касательная в P.',
      formula: '2P = -S',
      params,
      points: { p, q, third, result },
      line
    };
  }

  return {
    title: 'P + Q',
    description: 'Секущая пересекает кривую в третьей точке S. Результат сложения - отражение S.',
    formula: 'P + Q = -S',
    params,
    points: { p, q, third, result },
    line
  };
}

export function getAdditionDemo(mode: AdditionDemoMode): AdditionDemo {
  const params = ADDITION_DEMO_PARAMS;
  const p: CurvePoint = { x: 0, y: 1 };

  switch (mode) {
    case 'secant': {
      const q: CurvePoint = { x: 1, y: 1 };
      const third: CurvePoint = { x: -1, y: 1 };

      return {
        mode,
        title: 'P + Q',
        description: 'Секущая пересекает кривую в третьей точке S. Результат сложения - отражение S.',
        formula: 'P + Q = -S',
        params,
        points: {
          p,
          q,
          third,
          result: negatePoint(third)
        },
        line: {
          kind: 'line',
          slope: 0,
          intercept: 1
        }
      };
    }

    case 'tangent': {
      const third: CurvePoint = { x: 0.25, y: 0.875 };

      return {
        mode,
        title: 'P = Q',
        description: 'Когда P и Q совпадают, вместо секущей берется касательная в P.',
        formula: '2P = -S',
        params,
        points: {
          p,
          q: p,
          third,
          result: negatePoint(third)
        },
        line: {
          kind: 'line',
          slope: -0.5,
          intercept: 1
        }
      };
    }

    case 'vertical-opposite': {
      const q: CurvePoint = { x: 0, y: -1 };

      return {
        mode,
        title: 'P + (-P)',
        description: 'Вертикальная прямая проходит через P и -P. Сумма равна точке 0.',
        formula: 'P + (-P) = 0',
        params,
        points: {
          p,
          q,
          result: POINT_AT_INFINITY
        },
        line: {
          kind: 'vertical',
          x: 0
        }
      };
    }

    case 'vertical-tangent': {
      const rootPoint: CurvePoint = { x: -1.324717957, y: 0 };

      return {
        mode,
        title: 'P = Q, y = 0',
        description:
          'Касательная вертикальна: третьей конечной точки нет, ее роль играет бесконечно удаленная точка 0.',
        formula: '2P = 0',
        params,
        points: {
          p: rootPoint,
          q: rootPoint,
          result: POINT_AT_INFINITY
        },
        line: {
          kind: 'vertical',
          x: rootPoint.x
        }
      };
    }
  }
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
  let previousSample: { x: number; rhs: number } | undefined;

  const flushSegment = () => {
    if (upperPoints.length > 0) {
      segments.push({ branch: 'upper', points: upperPoints });
      segments.push({ branch: 'lower', points: lowerPoints });
      upperPoints = [];
      lowerPoints = [];
    }
  };

  const addPoint = (point: CurvePoint) => {
    upperPoints.push(point);
    lowerPoints.push({ x: point.x, y: -point.y });
  };

  const getCrossingPoint = (from: { x: number; rhs: number }, to: { x: number; rhs: number }): CurvePoint => {
    const ratio = from.rhs / (from.rhs - to.rhs);
    return {
      x: from.x + ratio * (to.x - from.x),
      y: 0
    };
  };

  for (let index = 0; index < sampleCount; index += 1) {
    const ratio = index / (sampleCount - 1);
    const x = xMin + ratio * (xMax - xMin);
    const rhs = evaluateCurveRightSide(x, params);

    if (rhs >= -epsilon) {
      if (previousSample && previousSample.rhs < -epsilon) {
        addPoint(getCrossingPoint(previousSample, { x, rhs }));
      }

      const y = Math.sqrt(Math.max(0, rhs));
      addPoint({ x, y });
    } else {
      if (previousSample && previousSample.rhs >= -epsilon) {
        addPoint(getCrossingPoint(previousSample, { x, rhs }));
      }

      flushSegment();
    }

    previousSample = { x, rhs };
  }

  flushSegment();

  return segments;
}

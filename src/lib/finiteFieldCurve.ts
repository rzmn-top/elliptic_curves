export type FiniteFieldCurveParams = {
  p: number;
  a: number;
  b: number;
};

export type FiniteFieldPoint = {
  x: number;
  y: number;
};

export type FiniteFieldInfinityPoint = {
  kind: 'infinity';
};

export type FiniteFieldGroupPoint = FiniteFieldPoint | FiniteFieldInfinityPoint;

export const FINITE_FIELD_POINT_AT_INFINITY: FiniteFieldInfinityPoint = { kind: 'infinity' };

function assertPositiveIntegerModulus(modulus: number): void {
  if (!Number.isInteger(modulus) || modulus <= 0) {
    throw new Error('Modulo arithmetic expects a positive integer modulus.');
  }
}

export function normalizeModulo(value: number, modulus: number): number {
  assertPositiveIntegerModulus(modulus);

  return ((value % modulus) + modulus) % modulus;
}

export function isPrime(value: number): boolean {
  if (!Number.isInteger(value) || value < 2) {
    return false;
  }

  if (value === 2) {
    return true;
  }

  if (value % 2 === 0) {
    return false;
  }

  for (let divisor = 3; divisor * divisor <= value; divisor += 2) {
    if (value % divisor === 0) {
      return false;
    }
  }

  return true;
}

export function getMultiplicativeInverse(value: number, modulus: number): number | undefined {
  assertPositiveIntegerModulus(modulus);

  let previousRemainder = modulus;
  let remainder = normalizeModulo(value, modulus);
  let previousCoefficient = 0;
  let coefficient = 1;

  while (remainder !== 0) {
    const quotient = Math.floor(previousRemainder / remainder);
    const nextRemainder = previousRemainder - quotient * remainder;
    const nextCoefficient = previousCoefficient - quotient * coefficient;

    previousRemainder = remainder;
    remainder = nextRemainder;
    previousCoefficient = coefficient;
    coefficient = nextCoefficient;
  }

  if (previousRemainder !== 1) {
    return undefined;
  }

  return normalizeModulo(previousCoefficient, modulus);
}

export function evaluateFiniteFieldRightSide(
  x: number,
  { p, a, b }: FiniteFieldCurveParams
): number {
  const normalizedX = normalizeModulo(x, p);

  return normalizeModulo(normalizedX ** 3 + a * normalizedX + b, p);
}

export function getFiniteFieldDiscriminantValue({ p, a, b }: FiniteFieldCurveParams): number {
  return normalizeModulo(4 * a ** 3 + 27 * b ** 2, p);
}

export function isSingularFiniteFieldCurve(params: FiniteFieldCurveParams): boolean {
  return getFiniteFieldDiscriminantValue(params) === 0;
}

export function isFiniteFieldPointAtInfinity(point: FiniteFieldGroupPoint): point is FiniteFieldInfinityPoint {
  return 'kind' in point && point.kind === 'infinity';
}

export function negateFiniteFieldPoint(point: FiniteFieldPoint, p: number): FiniteFieldPoint {
  return {
    x: normalizeModulo(point.x, p),
    y: normalizeModulo(-point.y, p)
  };
}

export function getFiniteFieldLineSlope(
  params: FiniteFieldCurveParams,
  point: FiniteFieldPoint,
  otherPoint: FiniteFieldPoint
): number | undefined {
  const sameX = normalizeModulo(point.x - otherPoint.x, params.p) === 0;
  const sameY = normalizeModulo(point.y - otherPoint.y, params.p) === 0;

  if (sameX && sameY) {
    const denominatorInverse = getMultiplicativeInverse(2 * point.y, params.p);

    return denominatorInverse === undefined
      ? undefined
      : normalizeModulo((3 * point.x ** 2 + params.a) * denominatorInverse, params.p);
  }

  const denominatorInverse = getMultiplicativeInverse(otherPoint.x - point.x, params.p);

  return denominatorInverse === undefined
    ? undefined
    : normalizeModulo((otherPoint.y - point.y) * denominatorInverse, params.p);
}

export function addFiniteFieldCurvePoints(
  params: FiniteFieldCurveParams,
  point: FiniteFieldGroupPoint,
  otherPoint: FiniteFieldGroupPoint
): FiniteFieldGroupPoint {
  if (isFiniteFieldPointAtInfinity(point)) {
    return otherPoint;
  }

  if (isFiniteFieldPointAtInfinity(otherPoint)) {
    return point;
  }

  if (normalizeModulo(point.x - otherPoint.x, params.p) === 0 &&
      normalizeModulo(point.y + otherPoint.y, params.p) === 0) {
    return FINITE_FIELD_POINT_AT_INFINITY;
  }

  const slope = getFiniteFieldLineSlope(params, point, otherPoint);

  if (slope === undefined) {
    return FINITE_FIELD_POINT_AT_INFINITY;
  }

  const x = normalizeModulo(slope ** 2 - point.x - otherPoint.x, params.p);
  const y = normalizeModulo(slope * (point.x - x) - point.y, params.p);

  return { x, y };
}

export function enumerateFiniteFieldCurvePoints(params: FiniteFieldCurveParams): FiniteFieldPoint[] {
  if (!isPrime(params.p)) {
    throw new Error('Elliptic curves over F_p require p to be prime.');
  }

  const points: FiniteFieldPoint[] = [];

  for (let x = 0; x < params.p; x += 1) {
    const rightSide = evaluateFiniteFieldRightSide(x, params);

    for (let y = 0; y < params.p; y += 1) {
      if (normalizeModulo(y ** 2, params.p) === rightSide) {
        points.push({ x, y });
      }
    }
  }

  return points;
}

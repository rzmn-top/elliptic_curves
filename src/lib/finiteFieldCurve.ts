export type FiniteFieldCurveParams = {
  p: number;
  a: number;
  b: number;
};

export type FiniteFieldPoint = {
  x: number;
  y: number;
};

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

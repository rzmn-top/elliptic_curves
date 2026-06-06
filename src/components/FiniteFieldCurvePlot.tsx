import {
  type FiniteFieldCurveParams,
  type FiniteFieldPoint,
  enumerateFiniteFieldCurvePoints,
  normalizeModulo
} from '../lib/finiteFieldCurve';

const EXAMPLE_CURVE = { a: -7, b: 10 };
const EXAMPLE_MODULI = [19, 97, 127, 487] as const;
type ExampleModulus = (typeof EXAMPLE_MODULI)[number];

const TICKS_BY_MODULUS: Record<ExampleModulus, number[]> = {
  19: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18],
  97: [0, 16, 32, 48, 64, 80, 96],
  127: [0, 18, 36, 54, 72, 90, 108, 126],
  487: [0, 81, 162, 243, 324, 405, 486]
};

const WIDTH = 420;
const HEIGHT = 420;
const GRID_SIZE = 310;
const PADDING = {
  top: 32,
  right: 22,
  bottom: 48,
  left: 54
};

type SymmetryPair = {
  x: number;
  y: number;
  reflectedY: number;
};

type FiniteFieldExample = {
  params: FiniteFieldCurveParams;
  points: FiniteFieldPoint[];
  ticks: number[];
};

function createPointKey({ x, y }: FiniteFieldPoint): string {
  return `${x}:${y}`;
}

function createFiniteFieldExample(p: ExampleModulus): FiniteFieldExample {
  const params = { p, ...EXAMPLE_CURVE };

  return {
    params,
    points: enumerateFiniteFieldCurvePoints(params),
    ticks: TICKS_BY_MODULUS[p]
  };
}

function createSymmetryPairs(points: FiniteFieldPoint[], p: number): SymmetryPair[] {
  const pointKeys = new Set(points.map(createPointKey));

  return points
    .map((point) => ({
      x: point.x,
      y: point.y,
      reflectedY: normalizeModulo(-point.y, p)
    }))
    .filter(
      ({ x, y, reflectedY }) =>
        y !== reflectedY && y < reflectedY && pointKeys.has(createPointKey({ x, y: reflectedY }))
    );
}

function mapX(x: number, p: number): number {
  return PADDING.left + (x / (p - 1)) * GRID_SIZE;
}

function mapY(y: number, p: number): number {
  return PADDING.top + ((p - 1 - y) / (p - 1)) * GRID_SIZE;
}

function getPointRadius(p: number): number {
  if (p <= 31) {
    return 4.6;
  }

  if (p <= 127) {
    return 2.7;
  }

  return 1.8;
}

const EXAMPLES = EXAMPLE_MODULI.map(createFiniteFieldExample);

export function FiniteFieldCurvePlot() {
  return (
    <figure
      className="curve-plot finite-field-plot"
      aria-label="Сетки точек эллиптической кривой над конечными полями"
    >
      <div className="finite-field-plot-grid">
        {EXAMPLES.map(({ params, points, ticks }) => {
          const symmetryPairs = params.p === 19 ? createSymmetryPairs(points, params.p) : [];
          const pointRadius = getPointRadius(params.p);
          const titleId = `finite-field-plot-title-${params.p}`;
          const descriptionId = `finite-field-plot-description-${params.p}`;

          return (
            <div className="finite-field-plot-card" key={params.p}>
              <svg
                data-testid="finite-field-grid"
                data-field-p={params.p}
                role="img"
                aria-labelledby={`${titleId} ${descriptionId}`}
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                preserveAspectRatio="xMidYMid meet"
              >
                <title id={titleId}>Точки кривой над F_{params.p}</title>
                <desc id={descriptionId}>
                  Черные точки показывают решения сравнения y^2 = x^3 - 7x + 10 по модулю {params.p}.
                </desc>

                <rect className="plot-background" x="0" y="0" width={WIDTH} height={HEIGHT} />
                <rect
                  className="finite-field-grid-border"
                  x={PADDING.left}
                  y={PADDING.top}
                  width={GRID_SIZE}
                  height={GRID_SIZE}
                />

                {ticks.map((value) => (
                  <line
                    key={`x-grid-${params.p}-${value}`}
                    className="plot-grid"
                    x1={mapX(value, params.p)}
                    x2={mapX(value, params.p)}
                    y1={PADDING.top}
                    y2={PADDING.top + GRID_SIZE}
                  />
                ))}
                {ticks.map((value) => (
                  <line
                    key={`y-grid-${params.p}-${value}`}
                    className="plot-grid"
                    x1={PADDING.left}
                    x2={PADDING.left + GRID_SIZE}
                    y1={mapY(value, params.p)}
                    y2={mapY(value, params.p)}
                  />
                ))}

                <line
                  className="plot-axis"
                  x1={PADDING.left}
                  x2={PADDING.left + GRID_SIZE}
                  y1={mapY(0, params.p)}
                  y2={mapY(0, params.p)}
                />
                <line
                  className="plot-axis"
                  x1={mapX(0, params.p)}
                  x2={mapX(0, params.p)}
                  y1={PADDING.top}
                  y2={PADDING.top + GRID_SIZE}
                />

                {symmetryPairs.map(({ x, y, reflectedY }) => (
                  <line
                    key={`symmetry-${params.p}-${x}-${y}-${reflectedY}`}
                    data-field-p={params.p}
                    className="finite-field-symmetry-line"
                    x1={mapX(x, params.p)}
                    x2={mapX(x, params.p)}
                    y1={mapY(y, params.p)}
                    y2={mapY(reflectedY, params.p)}
                  />
                ))}

                {ticks.map((tick) => (
                  <g key={`x-tick-${params.p}-${tick}`}>
                    <line
                      className="plot-tick"
                      x1={mapX(tick, params.p)}
                      x2={mapX(tick, params.p)}
                      y1={mapY(0, params.p) - 5}
                      y2={mapY(0, params.p) + 5}
                    />
                    <text className="plot-label" x={mapX(tick, params.p)} y={HEIGHT - 17} textAnchor="middle">
                      {tick}
                    </text>
                  </g>
                ))}
                {ticks.map((tick) => (
                  <g key={`y-tick-${params.p}-${tick}`}>
                    <line
                      className="plot-tick"
                      x1={mapX(0, params.p) - 5}
                      x2={mapX(0, params.p) + 5}
                      y1={mapY(tick, params.p)}
                      y2={mapY(tick, params.p)}
                    />
                    <text className="plot-label" x={PADDING.left - 12} y={mapY(tick, params.p) + 4} textAnchor="end">
                      {tick}
                    </text>
                  </g>
                ))}

                <text
                  className="plot-axis-label"
                  x={PADDING.left + GRID_SIZE}
                  y={mapY(0, params.p) - 10}
                  textAnchor="end"
                >
                  x
                </text>
                <text className="plot-axis-label" x={mapX(0, params.p) + 12} y={PADDING.top + 14}>
                  y
                </text>

                {points.map((point) => (
                  <circle
                    key={createPointKey(point)}
                    data-testid="finite-field-point"
                    data-field-p={params.p}
                    className="finite-field-point"
                    cx={mapX(point.x, params.p)}
                    cy={mapY(point.y, params.p)}
                    r={pointRadius}
                  />
                ))}
              </svg>
            </div>
          );
        })}
      </div>
    </figure>
  );
}

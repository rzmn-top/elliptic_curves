import { InlineMath } from 'react-katex';
import {
  type FiniteFieldPoint,
  addFiniteFieldCurvePoints,
  enumerateFiniteFieldCurvePoints,
  getFiniteFieldLineSlope,
  isFiniteFieldPointAtInfinity,
  negateFiniteFieldPoint
} from '../lib/finiteFieldCurve';

const PARAMS = { p: 127, a: -1, b: 3 };
const POINT_P: FiniteFieldPoint = { x: 16, y: 20 };
const POINT_Q: FiniteFieldPoint = { x: 41, y: 120 };
const TICKS = [0, 21, 42, 63, 84, 105, 126];
const WIDTH = 560;
const HEIGHT = 560;
const GRID_SIZE = 430;
const PADDING = {
  top: 34,
  right: 24,
  bottom: 58,
  left: 58
};

type LineSegment = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

type LabelPlacement = {
  label: string;
  point: FiniteFieldPoint;
  className: string;
  dx: number;
  dy: number;
};

const CURVE_POINTS = enumerateFiniteFieldCurvePoints(PARAMS);

function getExampleSlope(): number {
  const slope = getFiniteFieldLineSlope(PARAMS, POINT_P, POINT_Q);

  if (slope === undefined) {
    throw new Error('FiniteFieldAdditionPlot expects a non-vertical example line.');
  }

  return slope;
}

function getExampleResult(): FiniteFieldPoint {
  const result = addFiniteFieldCurvePoints(PARAMS, POINT_P, POINT_Q);

  if (isFiniteFieldPointAtInfinity(result)) {
    throw new Error('FiniteFieldAdditionPlot expects a finite example result.');
  }

  return result;
}

const SLOPE = getExampleSlope();
const POINT_R = getExampleResult();
const NEGATIVE_R = negateFiniteFieldPoint(POINT_R, PARAMS.p);

function createPointKey({ x, y }: FiniteFieldPoint): string {
  return `${x}:${y}`;
}

function mapX(x: number): number {
  return PADDING.left + (x / (PARAMS.p - 1)) * GRID_SIZE;
}

function mapY(y: number): number {
  return PADDING.top + ((PARAMS.p - 1 - y) / (PARAMS.p - 1)) * GRID_SIZE;
}

function createModuloLineSegments(slope: number, anchorPoint: FiniteFieldPoint): LineSegment[] {
  const signedSlope = slope > PARAMS.p / 2 ? slope - PARAMS.p : slope;
  const intercept = anchorPoint.y - signedSlope * anchorPoint.x;
  const maxCoordinate = PARAMS.p - 1;
  const rawYValues = [intercept, signedSlope * maxCoordinate + intercept];
  const minRawY = Math.min(...rawYValues);
  const maxRawY = Math.max(...rawYValues);
  const minWrap = Math.floor((-maxRawY - PARAMS.p) / PARAMS.p);
  const maxWrap = Math.ceil((maxCoordinate - minRawY + PARAMS.p) / PARAMS.p);
  const segments: LineSegment[] = [];

  for (let wrapIndex = minWrap; wrapIndex <= maxWrap; wrapIndex += 1) {
    const shiftedIntercept = intercept + wrapIndex * PARAMS.p;
    let xStart = 0;
    let xEnd = maxCoordinate;

    if (signedSlope > 0) {
      xStart = Math.max(xStart, (0 - shiftedIntercept) / signedSlope);
      xEnd = Math.min(xEnd, (maxCoordinate - shiftedIntercept) / signedSlope);
    } else if (signedSlope < 0) {
      xStart = Math.max(xStart, (maxCoordinate - shiftedIntercept) / signedSlope);
      xEnd = Math.min(xEnd, (0 - shiftedIntercept) / signedSlope);
    } else if (shiftedIntercept < 0 || shiftedIntercept > maxCoordinate) {
      continue;
    }

    if (xStart <= xEnd) {
      segments.push({
        x1: xStart,
        y1: signedSlope * xStart + shiftedIntercept,
        x2: xEnd,
        y2: signedSlope * xEnd + shiftedIntercept
      });
    }
  }

  return segments;
}

function formatPoint({ x, y }: FiniteFieldPoint): string {
  return `(${x}, ${y})`;
}

function PointLabel({ label, point, className, dx, dy }: LabelPlacement) {
  const labelX = mapX(point.x) + dx;
  const labelY = mapY(point.y) + dy;

  return (
    <g className={`finite-field-addition-label ${className}`}>
      <circle cx={labelX} cy={labelY} r="20" />
      <text x={labelX} y={labelY + 5} textAnchor="middle">
        {label}
      </text>
    </g>
  );
}

export function FiniteFieldAdditionPlot() {
  const lineSegments = createModuloLineSegments(SLOPE, POINT_P);

  return (
    <div className="finite-field-addition-layout">
      <figure
        className="curve-plot finite-field-addition-plot"
        aria-label="Сложение двух точек эллиптической кривой над конечным полем"
      >
        <svg
          data-testid="finite-field-addition-grid"
          role="img"
          aria-labelledby="finite-field-addition-title finite-field-addition-description"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="xMidYMid meet"
        >
          <title id="finite-field-addition-title">Сложение точек над F_127</title>
          <desc id="finite-field-addition-description">
            Модульная прямая проходит через P = (16, 20) и Q = (41, 120),
            пересекает кривую в -R, затем вертикальный отрезок отражает -R в R.
          </desc>

          <rect className="plot-background" x="0" y="0" width={WIDTH} height={HEIGHT} />
          <rect
            className="finite-field-grid-border"
            x={PADDING.left}
            y={PADDING.top}
            width={GRID_SIZE}
            height={GRID_SIZE}
          />

          {TICKS.map((value) => (
            <line
              key={`x-grid-${value}`}
              className="plot-grid"
              x1={mapX(value)}
              x2={mapX(value)}
              y1={PADDING.top}
              y2={PADDING.top + GRID_SIZE}
            />
          ))}
          {TICKS.map((value) => (
            <line
              key={`y-grid-${value}`}
              className="plot-grid"
              x1={PADDING.left}
              x2={PADDING.left + GRID_SIZE}
              y1={mapY(value)}
              y2={mapY(value)}
            />
          ))}

          <line className="plot-axis" x1={PADDING.left} x2={PADDING.left + GRID_SIZE} y1={mapY(0)} y2={mapY(0)} />
          <line className="plot-axis" x1={mapX(0)} x2={mapX(0)} y1={PADDING.top} y2={PADDING.top + GRID_SIZE} />

          {CURVE_POINTS.map((point) => (
            <circle
              key={createPointKey(point)}
              data-testid="finite-field-addition-point"
              className="finite-field-addition-point"
              cx={mapX(point.x)}
              cy={mapY(point.y)}
              r="4"
            />
          ))}

          {lineSegments.map((segment, index) => (
            <line
              key={`${segment.x1}-${segment.y1}-${index}`}
              data-testid="finite-field-addition-line-segment"
              className="finite-field-addition-line-segment"
              x1={mapX(segment.x1)}
              y1={mapY(segment.y1)}
              x2={mapX(segment.x2)}
              y2={mapY(segment.y2)}
            />
          ))}

          <line
            data-testid="finite-field-addition-reflection"
            className="finite-field-addition-reflection"
            x1={mapX(POINT_R.x)}
            y1={mapY(POINT_R.y)}
            x2={mapX(NEGATIVE_R.x)}
            y2={mapY(NEGATIVE_R.y)}
          />

          {[POINT_P, POINT_Q].map((point) => (
            <circle
              key={`selected-${createPointKey(point)}`}
              className="finite-field-addition-selected-point"
              cx={mapX(point.x)}
              cy={mapY(point.y)}
              r="5.4"
            />
          ))}

          <circle
            className="finite-field-addition-negative-point"
            cx={mapX(NEGATIVE_R.x)}
            cy={mapY(NEGATIVE_R.y)}
            r="5.4"
          />
          <circle
            className="finite-field-addition-result-point"
            cx={mapX(POINT_R.x)}
            cy={mapY(POINT_R.y)}
            r="5.4"
          />

          {TICKS.map((tick) => (
            <g key={`x-tick-${tick}`}>
              <line className="plot-tick" x1={mapX(tick)} x2={mapX(tick)} y1={mapY(0) - 5} y2={mapY(0) + 5} />
              <text className="plot-label" x={mapX(tick)} y={HEIGHT - 18} textAnchor="middle">
                {tick}
              </text>
            </g>
          ))}
          {TICKS.map((tick) => (
            <g key={`y-tick-${tick}`}>
              <line className="plot-tick" x1={mapX(0) - 5} x2={mapX(0) + 5} y1={mapY(tick)} y2={mapY(tick)} />
              <text className="plot-label" x={PADDING.left - 12} y={mapY(tick) + 4} textAnchor="end">
                {tick}
              </text>
            </g>
          ))}

          <text className="plot-axis-label" x={PADDING.left + GRID_SIZE} y={mapY(0) - 10} textAnchor="end">
            x
          </text>
          <text className="plot-axis-label" x={mapX(0) + 12} y={PADDING.top + 14}>
            y
          </text>

          <PointLabel label="P" point={POINT_P} className="is-input" dx={-30} dy={28} />
          <PointLabel label="Q" point={POINT_Q} className="is-input" dx={32} dy={26} />
          <PointLabel label="R" point={POINT_R} className="is-result" dx={32} dy={-4} />
        </svg>
      </figure>

      <aside className="finite-field-addition-notes" aria-label="Комментарии к сложению над конечным полем">
        <p className="panel-label">Сложение</p>
        <h4>P + Q = R</h4>
        <p>
          Сложение точек для кривой{' '}
          <InlineMath math="y^2 \equiv x^3 - x + 3 \pmod{127}" /> при{' '}
          <InlineMath math="P=(16,20)" /> и <InlineMath math="Q=(41,120)" />.
          Здесь <InlineMath math="P + Q = R" />. Над{' '}
          <InlineMath math="\mathbb{F}_{127}" /> прямая задается сравнением{' '}
          <InlineMath math="y \equiv mx + c \pmod{127}" />. Когда значение
          выходит за границу поля, координата возвращается по модулю, поэтому
          одна прямая выглядит как несколько отрезков.
        </p>
        <dl>
          <div>
            <dt>P</dt>
            <dd>{formatPoint(POINT_P)}</dd>
          </div>
          <div>
            <dt>Q</dt>
            <dd>{formatPoint(POINT_Q)}</dd>
          </div>
          <div>
            <dt>m</dt>
            <dd>{SLOPE}</dd>
          </div>
          <div>
            <dt>-R</dt>
            <dd>{formatPoint(NEGATIVE_R)}</dd>
          </div>
          <div>
            <dt>R</dt>
            <dd>{formatPoint(POINT_R)}</dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}

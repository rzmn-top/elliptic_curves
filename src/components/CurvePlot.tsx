import { useMemo } from 'react';
import {
  type CurveParams,
  type CurvePoint,
  sampleRealCurve
} from '../lib/ellipticCurve';

type CurvePlotProps = {
  params: CurveParams;
  xMin?: number;
  xMax?: number;
  sampleCount?: number;
};

type Tick = {
  value: number;
  position: number;
};

const WIDTH = 720;
const HEIGHT = 520;
const PADDING = {
  top: 28,
  right: 24,
  bottom: 48,
  left: 56
};

function createTicks(min: number, max: number, step: number): number[] {
  const ticks: number[] = [];

  for (let value = Math.ceil(min / step) * step; value <= max + 1e-9; value += step) {
    ticks.push(Number(value.toFixed(10)));
  }

  return ticks;
}

function createPath(points: CurvePoint[], mapX: (x: number) => number, mapY: (y: number) => number): string {
  return points
    .map((point, index) => {
      const command = index === 0 ? 'M' : 'L';

      return `${command} ${mapX(point.x).toFixed(2)} ${mapY(point.y).toFixed(2)}`;
    })
    .join(' ');
}

export function CurvePlot({
  params,
  xMin = -4,
  xMax = 4,
  sampleCount = 900
}: CurvePlotProps) {
  const segments = useMemo(
    () => sampleRealCurve(params, { xMin, xMax, sampleCount }),
    [params, sampleCount, xMax, xMin]
  );

  const yMax = useMemo(() => {
    const maxSampleY = segments.reduce((maxY, segment) => {
      const segmentMax = segment.points.reduce(
        (pointMax, point) => Math.max(pointMax, Math.abs(point.y)),
        0
      );

      return Math.max(maxY, segmentMax);
    }, 0);

    return Math.max(4, Math.ceil(maxSampleY + 0.5));
  }, [segments]);

  const yMin = -yMax;
  const plotWidth = WIDTH - PADDING.left - PADDING.right;
  const plotHeight = HEIGHT - PADDING.top - PADDING.bottom;
  const mapX = (x: number) => PADDING.left + ((x - xMin) / (xMax - xMin)) * plotWidth;
  const mapY = (y: number) => PADDING.top + ((yMax - y) / (yMax - yMin)) * plotHeight;
  const xTicks: Tick[] = createTicks(xMin, xMax, 1).map((value) => ({
    value,
    position: mapX(value)
  }));
  const yTickStep = yMax > 8 ? 2 : 1;
  const yTicks: Tick[] = createTicks(yMin, yMax, yTickStep).map((value) => ({
    value,
    position: mapY(value)
  }));
  const axisX = mapY(0);
  const axisY = mapX(0);

  return (
    <figure className="curve-plot" aria-label="График вещественных точек эллиптической кривой">
      <svg
        role="img"
        aria-labelledby="curve-plot-title curve-plot-description"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
      >
        <title id="curve-plot-title">График эллиптической кривой над R</title>
        <desc id="curve-plot-description">
          Точки строятся только для тех x, где правая часть уравнения неотрицательна.
        </desc>

        <rect className="plot-background" x="0" y="0" width={WIDTH} height={HEIGHT} />

        {xTicks.map((tick) => (
          <line
            key={`x-grid-${tick.value}`}
            className="plot-grid"
            x1={tick.position}
            x2={tick.position}
            y1={PADDING.top}
            y2={HEIGHT - PADDING.bottom}
          />
        ))}

        {yTicks.map((tick) => (
          <line
            key={`y-grid-${tick.value}`}
            className="plot-grid"
            x1={PADDING.left}
            x2={WIDTH - PADDING.right}
            y1={tick.position}
            y2={tick.position}
          />
        ))}

        <line
          className="plot-axis"
          x1={PADDING.left}
          x2={WIDTH - PADDING.right}
          y1={axisX}
          y2={axisX}
        />
        <line
          className="plot-axis"
          x1={axisY}
          x2={axisY}
          y1={PADDING.top}
          y2={HEIGHT - PADDING.bottom}
        />

        {xTicks.map((tick) => (
          <g key={`x-tick-${tick.value}`}>
            <line className="plot-tick" x1={tick.position} x2={tick.position} y1={axisX - 5} y2={axisX + 5} />
            <text className="plot-label" x={tick.position} y={HEIGHT - 18} textAnchor="middle">
              {tick.value}
            </text>
          </g>
        ))}

        {yTicks
          .filter((tick) => tick.value !== 0)
          .map((tick) => (
            <g key={`y-tick-${tick.value}`}>
              <line className="plot-tick" x1={axisY - 5} x2={axisY + 5} y1={tick.position} y2={tick.position} />
              <text className="plot-label" x={PADDING.left - 12} y={tick.position + 4} textAnchor="end">
                {tick.value}
              </text>
            </g>
          ))}

        <text className="plot-axis-label" x={WIDTH - PADDING.right} y={axisX - 10} textAnchor="end">
          x
        </text>
        <text className="plot-axis-label" x={axisY + 12} y={PADDING.top + 14}>
          y
        </text>

        {segments.map((segment, index) => (
          <path
            key={`${segment.branch}-${index}`}
            data-testid="curve-segment"
            className="curve-line"
            d={createPath(segment.points, mapX, mapY)}
          />
        ))}
      </svg>
    </figure>
  );
}

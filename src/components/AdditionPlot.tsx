import { type PointerEvent, useMemo, useRef, useState } from 'react';
import { InlineMath } from 'react-katex';
import {
  ADDITION_DEMO_PARAMS,
  ADDITION_DEMO_ROOT_X,
  type AdditionDemoMode,
  type AdditionLine,
  type CurvePoint,
  createPointOnRealCurve,
  getAdditionConstruction,
  getAdditionDemo,
  isPointAtInfinity,
  sampleRealCurve
} from '../lib/ellipticCurve';

type PlotPoint = {
  label: string;
  point: CurvePoint;
  role: 'input' | 'third' | 'result';
  pointKey?: PointKey;
};

type PointKey = 'p' | 'q';

type PointSelection = {
  x: number;
  sign: 1 | -1;
};

type DragState = {
  pointKey: PointKey;
  sign: 1 | -1;
  startClientX: number;
  startClientY: number;
  hasMoved: boolean;
};

type SvgCoordinates = {
  x: number;
  y: number;
};

const PRESETS: AdditionDemoMode[] = ['secant', 'tangent', 'vertical-opposite', 'vertical-tangent'];
const WIDTH = 760;
const HEIGHT = 500;
const DRAG_START_THRESHOLD = 3;
const DRAG_HIT_RADIUS = 30;
const PADDING = {
  top: 28,
  right: 28,
  bottom: 44,
  left: 56
};
const X_MIN = -2.2;
const X_MAX = 2.2;
const SELECTABLE_X_MIN = ADDITION_DEMO_ROOT_X;
const Y_MIN = -3.4;
const Y_MAX = 3.4;

function createPath(points: CurvePoint[], mapX: (x: number) => number, mapY: (y: number) => number): string {
  return points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${mapX(point.x).toFixed(2)} ${mapY(point.y).toFixed(2)}`)
    .join(' ');
}

function createLinePath(line: AdditionLine, mapX: (x: number) => number, mapY: (y: number) => number): string {
  if (line.kind === 'vertical') {
    return [
      `M ${mapX(line.x).toFixed(2)} ${mapY(Y_MIN).toFixed(2)}`,
      `L ${mapX(line.x).toFixed(2)} ${mapY(Y_MAX).toFixed(2)}`
    ].join(' ');
  }

  return [
    `M ${mapX(X_MIN).toFixed(2)} ${mapY(line.slope * X_MIN + line.intercept).toFixed(2)}`,
    `L ${mapX(X_MAX).toFixed(2)} ${mapY(line.slope * X_MAX + line.intercept).toFixed(2)}`
  ].join(' ');
}

function formatPoint(point: CurvePoint): string {
  return `(${point.x.toFixed(3).replace(/\.?0+$/, '')}, ${point.y.toFixed(3).replace(/\.?0+$/, '')})`;
}

function selectionFromPoint(point: CurvePoint): PointSelection {
  return {
    x: Number(point.x.toFixed(3)),
    sign: point.y < 0 ? -1 : 1
  };
}

function clampSelectableX(x: number): number {
  return Math.min(X_MAX, Math.max(SELECTABLE_X_MIN, x));
}

function getPointerDistanceFromStart(event: PointerEvent<SVGSVGElement>, dragState: DragState): number {
  return Math.hypot(event.clientX - dragState.startClientX, event.clientY - dragState.startClientY);
}

export function AdditionPlot() {
  const draggingPointRef = useRef<DragState | null>(null);
  const [mode, setMode] = useState<AdditionDemoMode>('secant');
  const [pSelection, setPSelection] = useState<PointSelection>({ x: 0, sign: 1 });
  const [qSelection, setQSelection] = useState<PointSelection>({ x: 1, sign: 1 });
  const segments = useMemo(
    () => sampleRealCurve(ADDITION_DEMO_PARAMS, { xMin: X_MIN, xMax: X_MAX, sampleCount: 700 }),
    []
  );

  const p = useMemo(
    () => createPointOnRealCurve(ADDITION_DEMO_PARAMS, pSelection.x, pSelection.sign),
    [pSelection]
  );
  const q = useMemo(
    () => createPointOnRealCurve(ADDITION_DEMO_PARAMS, qSelection.x, qSelection.sign),
    [qSelection]
  );
  const demo = useMemo(() => getAdditionConstruction(ADDITION_DEMO_PARAMS, p, q), [p, q]);

  const plotWidth = WIDTH - PADDING.left - PADDING.right;
  const plotHeight = HEIGHT - PADDING.top - PADDING.bottom;
  const mapX = (x: number) => PADDING.left + ((x - X_MIN) / (X_MAX - X_MIN)) * plotWidth;
  const mapY = (y: number) => PADDING.top + ((Y_MAX - y) / (Y_MAX - Y_MIN)) * plotHeight;
  const axisX = mapY(0);
  const axisY = mapX(0);
  const samePoint = Math.abs(p.x - q.x) < 1e-9 && Math.abs(p.y - q.y) < 1e-9;
  const staticMode = mode === 'vertical-tangent';
  const plottedPoints: PlotPoint[] = [
    {
      label: samePoint ? 'P=Q' : 'P',
      point: p,
      role: 'input',
      pointKey: 'p'
    }
  ];

  if (!samePoint) {
    plottedPoints.push({
      label: Math.abs(p.x - q.x) < 1e-9 && Math.abs(p.y + q.y) < 1e-9 ? '-P' : 'Q',
      point: q,
      role: 'input',
      pointKey: 'q'
    });
  }

  if (demo.points.third) {
    plottedPoints.push({
      label: 'S',
      point: demo.points.third,
      role: 'third'
    });
  }

  if (!isPointAtInfinity(demo.points.result)) {
    plottedPoints.push({
      label: samePoint ? '2P' : 'P+Q',
      point: demo.points.result,
      role: 'result'
    });
  }

  const updateSelection = (pointKey: PointKey, patch: Partial<PointSelection>) => {
    const setter = pointKey === 'p' ? setPSelection : setQSelection;

    setter((current) => ({
      ...current,
      ...patch,
      x: patch.x === undefined ? current.x : clampSelectableX(patch.x)
    }));
  };

  const applyPreset = (mode: AdditionDemoMode) => {
    const preset = getAdditionDemo(mode);
    setMode(mode);
    setPSelection(selectionFromPoint(preset.points.p));
    setQSelection(selectionFromPoint(preset.points.q ?? preset.points.p));
  };

  const setSelectionForDrag = (pointKey: PointKey, selection: PointSelection) => {
    if (mode === 'tangent' || mode === 'vertical-tangent') {
      setPSelection(selection);
      setQSelection(selection);
      return;
    }

    if (mode === 'vertical-opposite') {
      const oppositeSelection: PointSelection = {
        x: selection.x,
        sign: selection.sign === 1 ? -1 : 1
      };

      if (pointKey === 'p') {
        setPSelection(selection);
        setQSelection(oppositeSelection);
      } else {
        setPSelection(oppositeSelection);
        setQSelection(selection);
      }

      return;
    }

    updateSelection(pointKey, selection);
  };

  const getSvgCoordinates = (event: PointerEvent<SVGSVGElement>): SvgCoordinates | undefined => {
    const bounds = event.currentTarget.getBoundingClientRect();

    if (bounds.width === 0 || bounds.height === 0) {
      return undefined;
    }

    return {
      x: ((event.clientX - bounds.left) / bounds.width) * WIDTH,
      y: ((event.clientY - bounds.top) / bounds.height) * HEIGHT
    };
  };

  const getSelectionFromSvgCoordinates = ({ x: svgX }: SvgCoordinates, sign: 1 | -1): PointSelection => {
    const x = clampSelectableX(X_MIN + ((svgX - PADDING.left) / plotWidth) * (X_MAX - X_MIN));

    return {
      x,
      sign
    };
  };

  const getSelectionSign = (pointKey: PointKey): 1 | -1 => (pointKey === 'p' ? pSelection.sign : qSelection.sign);

  const getClosestInputPoint = ({ x, y }: SvgCoordinates): PointKey | undefined => {
    if (staticMode) {
      return undefined;
    }

    const inputPoints = plottedPoints.filter((point): point is PlotPoint & { pointKey: PointKey } =>
      Boolean(point.pointKey)
    );
    const closest = inputPoints.reduce<{ pointKey: PointKey; distance: number } | undefined>((current, point) => {
      const distance = Math.hypot(x - mapX(point.point.x), y - mapY(point.point.y));

      if (!current || distance < current.distance) {
        return { pointKey: point.pointKey, distance };
      }

      return current;
    }, undefined);

    return closest && closest.distance <= DRAG_HIT_RADIUS ? closest.pointKey : undefined;
  };

  const updatePointFromPointer = (event: PointerEvent<SVGSVGElement>, pointKey: PointKey, sign: 1 | -1) => {
    const coordinates = getSvgCoordinates(event);

    if (!coordinates) {
      return;
    }

    setSelectionForDrag(pointKey, getSelectionFromSvgCoordinates(coordinates, sign));
  };

  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    const coordinates = getSvgCoordinates(event);
    const pointKey = coordinates ? getClosestInputPoint(coordinates) : undefined;

    if (!pointKey) {
      return;
    }

    draggingPointRef.current = {
      pointKey,
      sign: getSelectionSign(pointKey),
      startClientX: event.clientX,
      startClientY: event.clientY,
      hasMoved: false
    };

    if ('setPointerCapture' in event.currentTarget) {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  };

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const dragState = draggingPointRef.current;

    if (!dragState) {
      return;
    }

    const distance = getPointerDistanceFromStart(event, dragState);

    if (!dragState.hasMoved && distance < DRAG_START_THRESHOLD) {
      return;
    }

    dragState.hasMoved = true;
    updatePointFromPointer(event, dragState.pointKey, dragState.sign);
  };

  const handlePointerUp = (event: PointerEvent<SVGSVGElement>) => {
    const dragState = draggingPointRef.current;
    draggingPointRef.current = null;

    if (!dragState) {
      return;
    }

    if (dragState.hasMoved || getPointerDistanceFromStart(event, dragState) >= DRAG_START_THRESHOLD) {
      updatePointFromPointer(event, dragState.pointKey, dragState.sign);
    }

    if ('releasePointerCapture' in event.currentTarget) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handlePointerCancel = () => {
    draggingPointRef.current = null;
  };

  return (
    <div className="addition-demo">
      <div className="addition-controls" role="group" aria-label="Быстрые случаи сложения точек">
        {PRESETS.map((option) => (
          <button
            key={option}
            type="button"
            className={option === mode ? 'addition-mode is-active' : 'addition-mode'}
            aria-pressed={option === mode}
            onClick={() => applyPreset(option)}
          >
            {getAdditionDemo(option).title}
          </button>
        ))}
      </div>

      <div className="addition-layout">
        <figure
          className={staticMode ? 'curve-plot addition-plot is-static' : 'curve-plot addition-plot'}
          aria-label={`Визуализация случая ${demo.title}`}
        >
          <svg
            role="img"
            aria-labelledby="addition-plot-title addition-plot-description"
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            preserveAspectRatio="xMidYMid meet"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
          >
            <title id="addition-plot-title">Геометрическое сложение точек</title>
            <desc id="addition-plot-description">{demo.description}</desc>

            <rect className="plot-background" x="0" y="0" width={WIDTH} height={HEIGHT} />

            {[-2, -1, 0, 1, 2].map((tick) => (
              <line
                key={`x-grid-${tick}`}
                className="plot-grid"
                x1={mapX(tick)}
                x2={mapX(tick)}
                y1={PADDING.top}
                y2={HEIGHT - PADDING.bottom}
              />
            ))}
            {[-3, -2, -1, 0, 1, 2, 3].map((tick) => (
              <line
                key={`y-grid-${tick}`}
                className="plot-grid"
                x1={PADDING.left}
                x2={WIDTH - PADDING.right}
                y1={mapY(tick)}
                y2={mapY(tick)}
              />
            ))}

            <line className="plot-axis" x1={PADDING.left} x2={WIDTH - PADDING.right} y1={axisX} y2={axisX} />
            <line className="plot-axis" x1={axisY} x2={axisY} y1={PADDING.top} y2={HEIGHT - PADDING.bottom} />

            {segments.map((segment, index) => (
              <path
                key={`${segment.branch}-${index}`}
                className="curve-line"
                d={createPath(segment.points, mapX, mapY)}
              />
            ))}

            <path
              data-testid="addition-line"
              className="addition-helper-line"
              d={createLinePath(demo.line, mapX, mapY)}
            />

            {plottedPoints.map(({ label, point, role, pointKey }) => (
              <g
                key={`${label}-${point.x}-${point.y}`}
                className={`addition-point addition-point-${role}`}
                data-testid={pointKey ? `addition-point-${pointKey}` : undefined}
              >
                <circle cx={mapX(point.x)} cy={mapY(point.y)} r="5.5" />
                <text x={mapX(point.x) + 9} y={mapY(point.y) - 9}>
                  {label}
                </text>
              </g>
            ))}
          </svg>
        </figure>

        <div className="addition-readout" aria-live="polite">
          <p className="panel-label">Сейчас</p>
          <h4>{demo.title}</h4>
          <p>{demo.description}</p>
          <div className="formula-block small-formula">
            <span data-testid="addition-formula">
              <InlineMath math={demo.formula} />
            </span>
          </div>
          <dl>
            <div>
              <dt>Результат</dt>
              <dd data-testid="addition-result">
                {isPointAtInfinity(demo.points.result) ? '0' : formatPoint(demo.points.result)}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}

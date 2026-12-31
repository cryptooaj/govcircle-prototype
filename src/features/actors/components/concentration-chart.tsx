'use client';

import { type PointerEvent, useState } from 'react';

import { ChartCanvas, type Plot } from '@/components/charts/chart-canvas';
import { Card } from '@/components/ui/card';
import { formatPercent } from '@/lib/cardano/format';

interface ConcentrationChartProps {
  /** Such as "representatives". */
  noun: string;
  /** What the first 1, 2, 3… largest hold together, between 0 and 1. */
  shares: number[];
}

const HEIGHT = 190;
const MARGIN = { top: 10, right: 8, bottom: 24, left: 38 };
const START = 10;

/** Shows how many hold most of the power. The visitor moves along the curve and the sentence follows. */
export function ConcentrationChart({ noun, shares }: ConcentrationChartProps) {
  const total = shares.length;
  const [count, setCount] = useState(Math.min(START, total));
  if (total < 2) return null;

  const half = shares.findIndex((share) => share >= 0.5) + 1;
  const xOf = (plot: Plot, position: number) =>
    plot.left + ((position - 1) / (total - 1)) * (plot.right - plot.left);
  const yOf = (plot: Plot, share: number) => plot.bottom - share * (plot.bottom - plot.top);

  const handlePointer = (event: PointerEvent<SVGRectElement>, plot: Plot) => {
    const box = event.currentTarget.ownerSVGElement!.getBoundingClientRect();
    const part = (event.clientX - box.left - plot.left) / (plot.right - plot.left);
    setCount(Math.min(total, Math.max(1, Math.round(part * (total - 1)) + 1)));
  };

  return (
    <Card className="flex flex-col">
      <h2 className="text-lg font-bold">Is the power in few hands?</h2>
      <p className="mt-0.5 text-[15px] text-muted">
        Half of it is with the {half} largest {noun}.
      </p>
      <p className="mt-4 mb-3" aria-live="polite">
        <span className="block text-4xl font-extrabold tracking-tight">
          {formatPercent(shares[count - 1]!)}
        </span>
        <span className="text-[15px] text-muted">
          {count === 1 ? 'is with the largest one' : `is with the ${count.toLocaleString('en-US')} largest`}
        </span>
      </p>
      <div className="mt-auto">
        <ChartCanvas
          label={`Share of the voting power that the largest ${noun} hold together.`}
          height={HEIGHT}
          margin={MARGIN}
        >
          {(plot) => {
            const line = shares
              .map((share, index) => `${xOf(plot, index + 1).toFixed(1)},${yOf(plot, share).toFixed(1)}`)
              .join(' L');
            return (
              <>
                {[0, 0.5, 1].map((share) => (
                  <g key={share}>
                    <line
                      x1={plot.left}
                      x2={plot.right}
                      y1={yOf(plot, share)}
                      y2={yOf(plot, share)}
                      className="stroke-border"
                    />
                    <text
                      x={plot.left - 6}
                      y={yOf(plot, share) + 4}
                      textAnchor="end"
                      className="fill-muted text-xs tabular-nums"
                    >
                      {formatPercent(share)}
                    </text>
                  </g>
                ))}
                <path
                  d={`M${line} L${plot.right},${plot.bottom} L${plot.left},${plot.bottom} Z`}
                  className="fade-in wait-300 fill-primary/10"
                />
                <path
                  d={`M${line}`}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  pathLength={1}
                  className="draw-in fill-none stroke-primary"
                />
                <line
                  x1={xOf(plot, count)}
                  x2={xOf(plot, count)}
                  y1={plot.top}
                  y2={plot.bottom}
                  className="stroke-muted"
                />
                <circle
                  cx={xOf(plot, count)}
                  cy={yOf(plot, shares[count - 1]!)}
                  r={6}
                  strokeWidth={2}
                  className="fill-primary stroke-surface"
                />
                <text x={plot.left} y={plot.bottom + 18} className="fill-muted text-xs">
                  1
                </text>
                <text x={plot.right} y={plot.bottom + 18} textAnchor="end" className="fill-muted text-xs">
                  all {total.toLocaleString('en-US')}
                </text>
                <rect
                  x={plot.left}
                  y={0}
                  width={Math.max(0, plot.right - plot.left)}
                  height={plot.bottom}
                  className="cursor-ew-resize fill-transparent"
                  onPointerMove={(event) => handlePointer(event, plot)}
                  onPointerDown={(event) => handlePointer(event, plot)}
                />
              </>
            );
          }}
        </ChartCanvas>
        <input
          type="range"
          min={1}
          max={total}
          value={count}
          onChange={(event) => setCount(Number(event.target.value))}
          aria-label={`How many of the largest ${noun}`}
          aria-valuetext={`The ${count} largest hold ${formatPercent(shares[count - 1]!)}`}
          className="mt-1 h-11 w-full accent-primary"
        />
      </div>
    </Card>
  );
}

'use client';

import { type KeyboardEvent, type PointerEvent, useState } from 'react';

import { ChartCanvas, type Plot } from '@/components/charts/chart-canvas';
import { ChartTooltip } from '@/components/charts/chart-tooltip';
import { Card } from '@/components/ui/card';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { useViewMode } from '@/features/view-mode/components/view-mode-provider';
import { formatCompact } from '@/lib/cardano/format';
import { formatDate, formatMonth } from '@/lib/dates';

import type { PowerPoint } from '../types';

/** An epoch lasts five days. */
const RANGES = { half: 37, all: Infinity };
type Range = keyof typeof RANGES;

const HEIGHT = 230;
const MARGIN = { top: 24, right: 10, bottom: 26, left: 48 };
const STEPS = [1, 2, 2.5, 5, 10];
const TICKS = 4;

/** The smallest round number that leaves room for the highest point. */
function roundUp(value: number) {
  const size = 10 ** Math.floor(Math.log10(Math.max(value, 1)));
  return size * STEPS.find((step) => step * size >= value)!;
}

/** How much ADA votes through someone, over time. */
export function PowerChart({ points }: { points: PowerPoint[] }) {
  const { viewMode } = useViewMode();
  const [range, setRange] = useState<Range>('half');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const shown = points.slice(-Math.min(RANGES[range], points.length));
  const first = shown[0];
  const last = shown.at(-1);
  if (!first || !last || shown.length < 2) return null;

  const top = roundUp(Math.max(...shown.map(({ ada }) => ada)));
  const active = activeIndex === null ? null : shown[activeIndex];
  const change = last.ada - first.ada;

  const xOf = (plot: Plot, index: number) =>
    plot.left + (index / (shown.length - 1)) * (plot.right - plot.left);
  const yOf = (plot: Plot, ada: number) => plot.bottom - (ada / top) * (plot.bottom - plot.top);

  const handlePointer = (event: PointerEvent<SVGRectElement>, plot: Plot) => {
    const box = event.currentTarget.ownerSVGElement!.getBoundingClientRect();
    const part = (event.clientX - box.left - plot.left) / (plot.right - plot.left);
    setActiveIndex(Math.round(Math.min(1, Math.max(0, part)) * (shown.length - 1)));
  };
  const handleKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = (activeIndex ?? shown.length - 1 - step) + step;
    setActiveIndex(Math.min(shown.length - 1, Math.max(0, index)));
  };

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Voting power over time</h2>
        {points.length > RANGES.half && (
          <SegmentedControl
            label="Time"
            isLabelHidden
            value={range}
            options={[
              { value: 'half', label: '6 months' },
              { value: 'all', label: 'All' },
            ]}
            onChange={(value) => {
              setRange(value);
              setActiveIndex(null);
            }}
          />
        )}
      </div>
      <p className="mt-1 mb-4 text-[15px] text-muted">
        {change === 0
          ? 'No change'
          : `${formatCompact(Math.abs(change))} ADA ${change > 0 ? 'more' : 'less'}`}{' '}
        since {formatMonth(first.startsAt)}
      </p>
      <ChartCanvas
        label={`Voting power from ${formatMonth(first.startsAt)}, ${formatCompact(first.ada)} ADA, to ${formatMonth(last.startsAt)}, ${formatCompact(last.ada)} ADA.`}
        height={HEIGHT}
        margin={MARGIN}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onBlur={() => setActiveIndex(null)}
      >
        {(plot) => {
          const line = shown
            .map(({ ada }, index) => `${xOf(plot, index).toFixed(1)},${yOf(plot, ada).toFixed(1)}`)
            .join(' L');
          return (
            <>
              <text x={0} y={10} className="fill-muted text-xs">
                ADA
              </text>
              {Array.from({ length: TICKS + 1 }, (_, index) => (top / TICKS) * index).map((ada) => (
                <g key={ada}>
                  <line
                    x1={plot.left}
                    x2={plot.right}
                    y1={yOf(plot, ada)}
                    y2={yOf(plot, ada)}
                    className="stroke-border"
                  />
                  <text
                    x={plot.left - 8}
                    y={yOf(plot, ada) + 4}
                    textAnchor="end"
                    className="fill-muted text-xs tabular-nums"
                  >
                    {formatCompact(ada)}
                  </text>
                </g>
              ))}
              <path
                d={`M${line} L${plot.right},${plot.bottom} L${plot.left},${plot.bottom} Z`}
                key={`area-${range}`}
                className="fade-in wait-300 fill-primary/10"
              />
              <path
                d={`M${line}`}
                key={`line-${range}`}
                strokeWidth={2}
                strokeLinejoin="round"
                pathLength={1}
                className="draw-in fill-none stroke-primary"
              />
              <text x={plot.left} y={plot.height - 6} className="fill-muted text-xs">
                {formatMonth(first.startsAt)}
              </text>
              <text x={plot.right} y={plot.height - 6} textAnchor="end" className="fill-muted text-xs">
                {formatMonth(last.startsAt)}
              </text>
              {active && activeIndex !== null && (
                <>
                  <line
                    x1={xOf(plot, activeIndex)}
                    x2={xOf(plot, activeIndex)}
                    y1={plot.top}
                    y2={plot.bottom}
                    className="stroke-muted"
                  />
                  <circle
                    cx={xOf(plot, activeIndex)}
                    cy={yOf(plot, active.ada)}
                    r={5}
                    strokeWidth={2}
                    className="fill-primary stroke-surface"
                  />
                </>
              )}
              <rect
                x={plot.left}
                y={0}
                width={Math.max(0, plot.right - plot.left)}
                height={plot.bottom}
                className="fill-transparent"
                onPointerMove={(event) => handlePointer(event, plot)}
                onPointerDown={(event) => handlePointer(event, plot)}
                onPointerLeave={(event) => event.pointerType === 'mouse' && setActiveIndex(null)}
              />
              {active && activeIndex !== null && (
                <ChartTooltip plot={plot} x={xOf(plot, activeIndex)} y={yOf(plot, active.ada)} height={62}>
                  <p className="font-bold">{formatCompact(active.ada)} ADA</p>
                  <p className="text-muted">
                    {formatDate(active.startsAt)}
                    {viewMode === 'professional' && `, epoch ${active.epoch}`}
                  </p>
                </ChartTooltip>
              )}
            </>
          );
        }}
      </ChartCanvas>
      <p role="status" className="sr-only">
        {active && `${formatDate(active.startsAt)}: ${formatCompact(active.ada)} ADA`}
      </p>
    </Card>
  );
}

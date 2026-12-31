'use client';

import { useRouter } from 'next/navigation';
import { type KeyboardEvent, type PointerEvent, useMemo, useState } from 'react';

import { ChartCanvas, type Plot } from '@/components/charts/chart-canvas';
import { ChartTooltip } from '@/components/charts/chart-tooltip';
import { Card } from '@/components/ui/card';
import { type ActorGroup, communityRoutes } from '@/config/routes';
import { formatCompact, formatPercent } from '@/lib/cardano/format';

import { REGULAR_SHARE } from '../lib/participation';

export interface ParticipationPoint {
  id: string;
  name: string;
  /** Between 0 and 1. */
  voted: number;
  /** Whole ADA. */
  ada: number;
  /** Whether the visitor's search and filter include them. */
  isMatch: boolean;
}

interface ParticipationChartProps {
  communityId: string;
  group: ActorGroup;
  /** Such as "representative". */
  noun: string;
  points: ParticipationPoint[];
}

const HEIGHT = 340;
const MARGIN = { top: 26, right: 16, bottom: 44, left: 46 };
const RADIUS = 5;
/** How far from a point the pointer may be, in pixels. */
const REACH = 36;
/** Everything below shares the lowest line, because a logarithm has no zero. */
const MIN_ADA = 100;

/** Shows at one glance who has much power and who uses it. Every dot is a person or a pool. */
export function ParticipationChart({ communityId, group, noun, points }: ParticipationChartProps) {
  const router = useRouter();
  const [activeId, setActiveId] = useState<string | null>(null);
  // Matches come last, so they are drawn above the others. Arrow keys follow the voting power.
  const drawn = useMemo(
    () => points.toSorted((a, b) => Number(a.isMatch) - Number(b.isMatch) || b.ada - a.ada),
    [points],
  );
  const reachable = drawn.filter(({ isMatch }) => isMatch);
  const active = reachable.find(({ id }) => id === activeId);
  const maxPower = Math.ceil(Math.log10(Math.max(MIN_ADA * 10, ...points.map(({ ada }) => ada))));
  const minPower = Math.log10(MIN_ADA);

  const xOf = (plot: Plot, voted: number) => plot.left + voted * (plot.right - plot.left);
  const yOf = (plot: Plot, ada: number) =>
    plot.bottom -
    ((Math.log10(Math.max(ada, MIN_ADA)) - minPower) / (maxPower - minPower)) * (plot.bottom - plot.top);

  const open = (id: string) => router.push(communityRoutes(communityId).actor(group, id));

  const findNearest = (event: PointerEvent<SVGRectElement>, plot: Plot) => {
    const box = event.currentTarget.ownerSVGElement!.getBoundingClientRect();
    const [x, y] = [event.clientX - box.left, event.clientY - box.top];
    let nearest: { id: string; distance: number } | null = null;
    for (const { id, voted, ada } of reachable) {
      const distance = Math.hypot(xOf(plot, voted) - x, yOf(plot, ada) - y);
      if (distance <= REACH && (!nearest || distance < nearest.distance)) nearest = { id, distance };
    }
    return nearest?.id ?? null;
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (step && reachable.length > 0) {
      event.preventDefault();
      const index = active ? reachable.indexOf(active) + step : 0;
      setActiveId(reachable[(index + reachable.length) % reachable.length]!.id);
    } else if (event.key === 'Enter' && active) open(active.id);
    else if (event.key === 'Escape') setActiveId(null);
  };

  return (
    <Card>
      <h2 className="text-lg font-bold">Who uses their power?</h2>
      <p className="mt-0.5 mb-3 text-[15px] text-muted">
        Each dot is one {noun}. Further right votes more often, higher up holds more. Select a dot to open it.
      </p>
      <ChartCanvas
        label={`${points.length} dots by share of votes cast and voting power. The list below holds the same numbers.`}
        height={HEIGHT}
        margin={MARGIN}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onBlur={() => setActiveId(null)}
      >
        {(plot) => (
          <>
            {Array.from({ length: maxPower - minPower + 1 }, (_, index) => 10 ** (minPower + index)).map(
              (ada) => (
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
                    {ada === MIN_ADA && '≤'}
                    {formatCompact(ada)}
                  </text>
                </g>
              ),
            )}
            <text x={0} y={12} className="fill-muted text-xs">
              ADA
            </text>
            {[0, 0.25, 0.5, 0.75, 1].map((share) => (
              <text
                key={share}
                x={xOf(plot, share)}
                y={plot.bottom + 18}
                textAnchor={share === 1 ? 'end' : 'middle'}
                className="fill-muted text-xs tabular-nums"
              >
                {formatPercent(share)}
              </text>
            ))}
            <text
              x={(plot.left + plot.right) / 2}
              y={plot.bottom + 38}
              textAnchor="middle"
              className="fill-muted text-xs"
            >
              of proposals voted on
            </text>
            <line
              x1={xOf(plot, REGULAR_SHARE)}
              x2={xOf(plot, REGULAR_SHARE)}
              y1={plot.top - 4}
              y2={plot.bottom}
              strokeWidth={1.5}
              strokeDasharray="6 4"
              className="stroke-muted"
            />
            <text x={xOf(plot, REGULAR_SHARE)} y={12} textAnchor="middle" className="fill-muted text-xs">
              Votes regularly: {formatPercent(REGULAR_SHARE)} or more
            </text>
            <g className="fade-in">
              {drawn.map(({ id, voted, ada, isMatch }) => (
                <circle
                  key={id}
                  cx={xOf(plot, voted)}
                  cy={yOf(plot, ada)}
                  r={RADIUS}
                  className={`stroke-surface ${isMatch ? 'fill-primary/75' : 'fill-border'}`}
                />
              ))}
            </g>
            {active && (
              <circle
                cx={xOf(plot, active.voted)}
                cy={yOf(plot, active.ada)}
                r={RADIUS + 3}
                strokeWidth={3}
                className="fill-primary stroke-surface"
              />
            )}
            <rect
              x={plot.left - RADIUS}
              y={plot.top - RADIUS}
              width={Math.max(0, plot.right - plot.left + 2 * RADIUS)}
              height={plot.bottom - plot.top + 2 * RADIUS}
              className={`fill-transparent ${active ? 'cursor-pointer' : ''}`}
              onPointerMove={(event) => setActiveId(findNearest(event, plot))}
              onPointerLeave={(event) => event.pointerType === 'mouse' && setActiveId(null)}
              onClick={(event) => {
                const id = findNearest(event as unknown as PointerEvent<SVGRectElement>, plot);
                if (id) open(id);
              }}
            />
            {active && (
              <ChartTooltip plot={plot} x={xOf(plot, active.voted)} y={yOf(plot, active.ada)} height={88}>
                <p className="truncate font-bold">{active.name}</p>
                <p>
                  <strong>{formatPercent(active.voted)}</strong> <span className="text-muted">voted on</span>
                </p>
                <p>
                  <strong>{formatCompact(active.ada)} ADA</strong>{' '}
                  <span className="text-muted">voting power</span>
                </p>
              </ChartTooltip>
            )}
          </>
        )}
      </ChartCanvas>
      <p role="status" className="sr-only">
        {active &&
          `${active.name}: votes on ${formatPercent(active.voted)}, ${formatCompact(active.ada)} ADA. Press Enter to open.`}
      </p>
    </Card>
  );
}

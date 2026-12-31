import type { ReactNode } from 'react';

import type { Plot } from './chart-canvas';

const MAX_WIDTH = 224;
const GAP = 14;

interface ChartTooltipProps {
  plot: Plot;
  x: number;
  y: number;
  /** Room to reserve. The box grows upwards from its lower edge. */
  height: number;
  children: ReactNode;
}

/**
 * A small box beside a point. It is placed with SVG attributes, because the Content-Security-Policy does not allow
 * style attributes.
 */
export function ChartTooltip({ plot, x, y, height, children }: ChartTooltipProps) {
  const isOnRight = x < plot.width / 2;
  const room = (isOnRight ? plot.width - x : x) - GAP;
  const width = Math.min(MAX_WIDTH, room);
  const top = Math.min(Math.max(0, y - height / 2), plot.height - height);
  return (
    <foreignObject
      x={isOnRight ? x + GAP : x - GAP - width}
      y={top}
      width={width}
      height={height}
      className="pointer-events-none overflow-visible"
    >
      <div
        className={`fade-in w-fit max-w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm leading-snug shadow-lg ${isOnRight ? '' : 'ml-auto'}`}
      >
        {children}
      </div>
    </foreignObject>
  );
}

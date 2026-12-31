'use client';

import { type ComponentProps, type ReactNode, useRef } from 'react';

import { useElementWidth } from './use-element-width';

export interface Margin {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface Plot {
  width: number;
  height: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

interface ChartCanvasProps extends Omit<ComponentProps<'svg'>, 'children' | 'width' | 'height'> {
  /** What the chart shows, for people who cannot see it. */
  label: string;
  height: number;
  margin: Margin;
  children: (plot: Plot) => ReactNode;
}

/** An SVG as wide as its place, drawn in real pixels so that text keeps its size. Holds its height from the start. */
export function ChartCanvas({ label, height, margin, children, ...props }: ChartCanvasProps) {
  const ref = useRef<HTMLDivElement>(null);
  const width = useElementWidth(ref);
  return (
    <div ref={ref} className="w-full min-w-0">
      <svg
        role="img"
        aria-label={label}
        width="100%"
        height={height}
        className="block overflow-visible rounded-lg select-none"
        {...props}
      >
        {width !== null &&
          children({
            width,
            height,
            left: margin.left,
            right: width - margin.right,
            top: margin.top,
            bottom: height - margin.bottom,
          })}
      </svg>
    </div>
  );
}

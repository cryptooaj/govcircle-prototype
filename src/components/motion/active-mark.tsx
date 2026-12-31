'use client';

import { useLayoutEffect, useRef } from 'react';

import { prefersReducedMotion } from '@/lib/prefers-reduced-motion';

const DURATION_MS = 220;
const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

/** Where the mark of a group was last. It counts only for the moment in which the next one appears. */
const lastPlaces = new Map<string, { left: number; width: number; at: number }>();
const HANDOVER_MS = 50;

interface ActiveMarkProps {
  /** The same for all options of one switch or menu. */
  group: string;
  className: string;
}

/**
 * Marks the chosen option. Render it inside that option only: when another one is chosen, the mark slides over from
 * the old place. The option needs `relative`. If the mark lies behind the text, the
 * whole group needs `isolate`, so that the mark passes behind the other labels too.
 */
export function ActiveMark({ group, className }: ActiveMarkProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const mark = ref.current!;
    const from = lastPlaces.get(group);
    const { left, width } = mark.getBoundingClientRect();
    if (from && width > 0 && performance.now() - from.at < HANDOVER_MS && !prefersReducedMotion()) {
      mark.animate(
        { transform: [`translateX(${from.left - left}px) scaleX(${from.width / width})`, 'none'] },
        { duration: DURATION_MS, easing: EASE_OUT },
      );
    }
    return () => {
      const place = mark.getBoundingClientRect();
      lastPlaces.set(group, { left: place.left, width: place.width, at: performance.now() });
    };
  }, [group]);

  return <span ref={ref} aria-hidden="true" className={`absolute origin-left ${className}`} />;
}

'use client';

import { usePathname, useSelectedLayoutSegment } from 'next/navigation';
import { type ReactNode, useLayoutEffect, useRef } from 'react';

import { prefersReducedMotion } from '@/lib/prefers-reduced-motion';

const DURATION_MS = 260;
const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

/** The first blocks follow each other closely, with shrinking gaps, and the rest comes with the last one. */
const DELAYS_MS = [0, 40, 70, 90];
/** The heading leads, so it travels furthest. */
const DISTANCES_PX = [12, 8];

interface PageTransitionProps {
  /** `area` watches the first part of the address, `page` all of it. */
  watch: 'area' | 'page';
  children: ReactNode;
}

/**
 * Lets a new page arrive in one short wave. The first page is shown at once, so that nothing delays it, and a
 * change of the query alone plays nothing.
 */
export function PageTransition({ watch, children }: PageTransitionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const area = useSelectedLayoutSegment();
  const pathname = usePathname();
  const address = watch === 'area' ? area : pathname;
  const shownAddress = useRef(address);

  useLayoutEffect(() => {
    if (shownAddress.current === address) return;
    shownAddress.current = address;
    const page = ref.current!;
    const blocks = [...page.querySelectorAll('[data-page-blocks] > *')];

    if (blocks.length === 0 || prefersReducedMotion()) {
      page.animate({ opacity: [0, 1] }, { duration: DURATION_MS, easing: EASE_OUT });
      return;
    }
    for (const [index, block] of blocks.entries()) {
      const distance = DISTANCES_PX[index] ?? DISTANCES_PX.at(-1)!;
      block.animate(
        { opacity: [0, 1], transform: [`translateY(${distance}px)`, 'none'] },
        {
          duration: DURATION_MS,
          easing: EASE_OUT,
          delay: DELAYS_MS[index] ?? DELAYS_MS.at(-1)!,
          fill: 'backwards',
        },
      );
    }
  }, [address]);

  return <div ref={ref}>{children}</div>;
}

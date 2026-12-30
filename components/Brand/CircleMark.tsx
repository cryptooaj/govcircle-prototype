import React from 'react';

const ring = (count: number, radius: number, size: number, startDegrees: number) =>
  Array.from({ length: count }, (_, i) => {
    const angle = ((startDegrees + (360 / count) * i) * Math.PI) / 180;
    return { x: 320 + radius * Math.cos(angle), y: 320 + radius * Math.sin(angle), size };
  });

/** The logo's three rings, measured from public/assets/govcircle.png. */
const RINGS = [
  { dots: ring(10, 204, 29, 0), opacity: 1 },
  { dots: ring(15, 265, 18, 90), opacity: 0.85 },
  { dots: ring(18, 314, 11, 0), opacity: 0.6 },
];

/** The GovCircle mark, drawn in the current text colour. */
export const CircleMark: React.FC<{ className?: string; children?: React.ReactNode }> = ({ className, children }) => (
  <svg viewBox="-6 -6 652 652" className={className} fill="currentColor" aria-hidden="true">
    <circle cx="320" cy="320" r="204" fill="none" stroke="currentColor" strokeWidth="4" opacity="0.7" />
    {RINGS.map(({ dots, opacity }) => (
      <g key={dots.length} opacity={opacity}>
        {dots.map((dot) => (
          <circle key={`${dot.x}-${dot.y}`} cx={dot.x} cy={dot.y} r={dot.size} />
        ))}
      </g>
    ))}
    {children}
  </svg>
);

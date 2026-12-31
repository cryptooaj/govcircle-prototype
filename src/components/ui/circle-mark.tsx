const CENTER = 320;

const ring = (count: number, radius: number, size: number, startDegrees: number) =>
  Array.from({ length: count }, (_, index) => {
    const angle = ((startDegrees + (360 / count) * index) * Math.PI) / 180;
    // Rounded, because the server and the browser may differ in the last digit.
    return {
      x: (CENTER + radius * Math.cos(angle)).toFixed(2),
      y: (CENTER + radius * Math.sin(angle)).toFixed(2),
      size,
    };
  });

/** The logo's three rings, measured from public/brand/logo.png. */
const RINGS = [
  { dots: ring(10, 204, 29, 0), opacity: 1 },
  { dots: ring(15, 265, 18, 90), opacity: 0.85 },
  { dots: ring(18, 314, 11, 0), opacity: 0.6 },
];

interface CircleMarkProps {
  className?: string;
  /** Lets the rings spread from the middle once, for the first screen of an area. */
  isRippling?: boolean;
}

/** One ring after the other, from the inside out. */
const RIPPLES = ['ripple-in', 'ripple-in wait-100', 'ripple-in wait-150'];

/** The GovCircle mark, drawn in the current text colour. */
export function CircleMark({ className, isRippling = false }: CircleMarkProps) {
  return (
    <svg viewBox="-6 -6 652 652" className={className} fill="currentColor" aria-hidden="true">
      <circle
        cx={CENTER}
        cy={CENTER}
        r="204"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        opacity="0.7"
      />
      {RINGS.map(({ dots, opacity }, index) => (
        <g key={dots.length} opacity={opacity} className={isRippling ? RIPPLES[index] : undefined}>
          {dots.map(({ x, y, size }) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={size} />
          ))}
        </g>
      ))}
    </svg>
  );
}

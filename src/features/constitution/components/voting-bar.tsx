import type { VoteResult } from '../types';

const PARTS = [
  { key: 'yes', className: 'fill-vote-yes' },
  { key: 'no', className: 'fill-vote-no' },
  { key: 'abstain', className: 'fill-vote-abstain' },
] as const;

export function VotingBar({ label, result }: { label: string; result: VoteResult }) {
  const starts = { yes: 0, no: result.yes, abstain: result.yes + result.no };
  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
        <span className="font-semibold">{label}</span>
        <span className="whitespace-nowrap text-muted tabular-nums">
          <strong className="font-semibold text-foreground">Yes {result.yes}%</strong> · No {result.no}% ·
          Abstain {result.abstain}%
        </span>
      </div>
      {/* Drawn as SVG, because the Content-Security-Policy does not allow style attributes. */}
      <svg className="h-2.5 w-full rounded-full" aria-hidden="true">
        <g className="grow-in">
          {PARTS.map(({ key, className }) => (
            <rect
              key={key}
              x={`${starts[key]}%`}
              width={`${result[key]}%`}
              height="100%"
              className={`stroke-surface stroke-2 ${className}`}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}

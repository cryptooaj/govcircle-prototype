'use client';

import { useState } from 'react';

import { Card } from '@/components/ui/card';
import { formatDate, formatMonth } from '@/lib/dates';

export interface Seat {
  id: string;
  name: string;
  startsAt: string;
  endsAt: string;
  isCurrent: boolean;
}

const HEIGHT = 12;

/** Who sat on the committee and how long the current members stay. */
export function SeatsTimeline({ seats, now }: { seats: Seat[]; now: string }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  if (seats.length === 0) return null;
  const start = Math.min(...seats.map(({ startsAt }) => Date.parse(startsAt)));
  const end = Math.max(...seats.map(({ endsAt }) => Date.parse(endsAt)));
  const at = (iso: string) => ((Date.parse(iso) - start) / (end - start)) * 100;
  const today = at(now);

  return (
    <Card>
      <h2 className="text-xl font-bold">Seats over time</h2>
      <p className="mt-0.5 text-[15px] text-muted">From the first vote to the end of the term.</p>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
        <LegendItem className="bg-role-cc" label="Served" />
        <LegendItem className="bg-role-cc/30" label="Still to come" />
        <LegendItem className="bg-vote-abstain" label="Former member" />
      </ul>
      <ol className="mt-3">
        {seats.map((seat) => {
          const from = at(seat.startsAt);
          const to = at(seat.endsAt);
          const served = Math.min(to, today);
          const isActive = seat.id === activeId;
          return (
            <li
              key={seat.id}
              tabIndex={0}
              onPointerEnter={() => setActiveId(seat.id)}
              onPointerLeave={() => setActiveId(null)}
              onFocus={() => setActiveId(seat.id)}
              onBlur={() => setActiveId(null)}
              className={`grid gap-x-4 rounded-md px-1 py-1.5 sm:grid-cols-[15rem_1fr] sm:items-center ${isActive ? 'bg-hover' : ''}`}
            >
              <span className="flex justify-between gap-3 text-[15px] sm:block">
                <span className="truncate font-semibold">{seat.name}</span>
                <span className="shrink-0 text-sm text-muted sm:block">
                  {isActive
                    ? `${formatDate(seat.startsAt)} – ${formatDate(seat.endsAt)}`
                    : seat.isCurrent
                      ? `until ${formatMonth(seat.endsAt)}`
                      : `left ${formatMonth(seat.endsAt)}`}
                </span>
              </span>
              <svg className="mt-1 h-3 w-full overflow-visible sm:mt-0" aria-hidden="true">
                <rect width="100%" height={HEIGHT} rx={4} className="fill-surface-muted" />
                <rect
                  x={`${from}%`}
                  width={`${Math.max(served - from, 0.5)}%`}
                  height={HEIGHT}
                  rx={4}
                  className={`grow-in ${seat.isCurrent ? 'fill-role-cc' : 'fill-vote-abstain'}`}
                />
                {seat.isCurrent && to > today && (
                  <rect
                    x={`${today}%`}
                    width={`${to - today}%`}
                    height={HEIGHT}
                    rx={4}
                    className="fade-in wait-300 fill-role-cc/30"
                  />
                )}
                <line
                  x1={`${today}%`}
                  x2={`${today}%`}
                  y1={-6}
                  y2={HEIGHT + 6}
                  strokeWidth={2}
                  className="stroke-foreground"
                />
              </svg>
            </li>
          );
        })}
      </ol>
      <p className="mt-1 text-sm text-muted">The dark line is today.</p>
    </Card>
  );
}

function LegendItem({ className, label }: { className: string; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <span className={`size-3 rounded-sm ${className}`} aria-hidden="true" />
      {label}
    </li>
  );
}

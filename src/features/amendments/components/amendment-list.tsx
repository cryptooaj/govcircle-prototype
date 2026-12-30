import { numberAmendments, type NumberedAmendment } from '../lib/number-amendments';
import type { Amendment } from '../types';

import { AmendmentCard } from './amendment-card';

interface AmendmentListProps {
  amendments: Amendment[];
  /** Hides amendments whose reason does not contain this text. The numbers stay the same. */
  filter?: string;
  showReasons?: boolean;
  onRemove?: (amendment: Amendment) => void;
}

export function AmendmentList({ amendments, filter = '', showReasons = true, onRemove }: AmendmentListProps) {
  const { parts, rules } = numberAmendments(amendments);
  const groups = [
    { title: 'Structure changes', items: parts },
    { title: 'Rule changes', items: rules },
  ];
  const isVisible = ({ amendment }: NumberedAmendment) =>
    amendment.reason.toLowerCase().includes(filter.trim().toLowerCase());

  return (
    <div className="space-y-10">
      {groups.map(({ title, items }) => {
        const visible = items.filter(isVisible);
        if (visible.length === 0) return null;
        return (
          <section key={title}>
            <h3 className="mb-4 text-xl font-bold tracking-tight">{title}</h3>
            <div className="space-y-4">
              {visible.map(({ amendment, number }) => (
                <AmendmentCard
                  key={number}
                  amendment={amendment}
                  number={number}
                  showReason={showReasons}
                  onRemove={onRemove && (() => onRemove(amendment))}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

import { ArrowRight, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';

import { IconButton } from '@/components/ui/button';
import { ShownIn } from '@/features/view-mode/components/shown-in';

import { amendmentAnchor } from '../lib/amendment-anchor';
import { type DiffSegment, diffWords } from '../lib/word-diff';
import type { Amendment, AmendmentAction } from '../types';

const ACTIONS: Record<AmendmentAction, { label: string; className: string }> = {
  Edit: { label: 'Edited', className: 'bg-info/10 text-info' },
  Add: { label: 'Added', className: 'bg-success/10 text-success' },
  Remove: { label: 'Removed', className: 'bg-error/10 text-error' },
};

const SIDES = {
  before: {
    label: 'Before',
    box: 'bg-warning/10',
    labelText: 'text-warning',
    change: 'removed',
    mark: 'bg-warning/30',
  },
  after: { label: 'After', box: 'bg-info/10', labelText: 'text-info', change: 'added', mark: 'bg-info/30' },
} as const;

/** The text and position that an amendment changes, for a rule and for a part alike. */
interface AmendedItem {
  text: string;
  order: number;
  type?: string;
}

function getAmendedItems(amendment: Amendment): { base?: AmendedItem; revised?: AmendedItem } {
  if (amendment.kind === 'rule') {
    const toItem = (rule: typeof amendment.base) => rule && { text: rule.content, order: rule.order };
    return { base: toItem(amendment.base), revised: toItem(amendment.revised) };
  }
  const toItem = (part: typeof amendment.base) =>
    part && { text: part.title, order: part.order, type: part.type };
  return { base: toItem(amendment.base), revised: toItem(amendment.revised) };
}

interface AmendmentCardProps {
  amendment: Amendment;
  /** Comments refer to it as "Amendment 3". */
  number: number;
  showReason: boolean;
  onRemove?: () => void;
}

export function AmendmentCard({ amendment, number, showReason, onRemove }: AmendmentCardProps) {
  const action = ACTIONS[amendment.action];
  const { base, revised } = getAmendedItems(amendment);

  return (
    <article
      id={amendmentAnchor(number)}
      className="scroll-mt-24 rounded-xl border border-border bg-surface p-5"
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <h4 className="flex flex-wrap items-center gap-2 leading-snug font-bold">
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${action.className}`}
          >
            {action.label}
          </span>
          {amendment.path}
        </h4>
        <div className="flex items-center gap-2">
          <span className="rounded-lg border border-border bg-surface-muted px-2 py-1 text-[13px] font-bold text-muted">
            #{number}
          </span>
          {onRemove && (
            <IconButton
              label={`Remove amendment ${number}`}
              icon={<Trash2 size={17} />}
              onClick={onRemove}
              className="-my-2 hover:!text-error"
            />
          )}
        </div>
      </div>

      {base && revised ? (
        <Comparison base={base} revised={revised} />
      ) : (
        <div className={`rounded-lg p-4 ${base ? 'bg-error/10' : 'bg-success/10'}`}>
          <ItemText item={(base ?? revised)!} />
        </div>
      )}

      {showReason && (
        <p className="mt-4 border-t border-border/50 pt-4 leading-relaxed">
          <span className="font-semibold">Reason:</span> {amendment.reason}
        </p>
      )}
    </article>
  );
}

function Comparison({ base, revised }: { base: AmendedItem; revised: AmendedItem }) {
  const segments = diffWords(base.text, revised.text);
  return (
    <div className="flex flex-col gap-4 md:flex-row">
      <ComparisonSide side="before" item={base} segments={segments} />
      <ArrowRight size={24} className="hidden shrink-0 self-center text-muted md:block" aria-hidden="true" />
      <ComparisonSide side="after" item={revised} other={base} segments={segments} />
    </div>
  );
}

interface ComparisonSideProps {
  side: keyof typeof SIDES;
  item: AmendedItem;
  /** What to compare the position and type with. */
  other?: AmendedItem;
  segments: DiffSegment[];
}

function ComparisonSide({ side, item, other, segments }: ComparisonSideProps) {
  const { label, box, labelText, change, mark } = SIDES[side];
  return (
    <div className={`flex-1 rounded-lg p-4 ${box}`}>
      <p className={`mb-2 text-[13px] font-bold ${labelText}`}>{label}</p>
      <ItemText item={item} other={other}>
        {segments.map(({ type, text }, index) => {
          if (type === 'same') return text;
          if (type !== change) return null;
          return (
            <mark key={index} className={`rounded-[4px] box-decoration-clone py-0.5 text-foreground ${mark}`}>
              {text}
            </mark>
          );
        })}
      </ItemText>
    </div>
  );
}

function ItemText({
  item,
  other = item,
  children = item.text,
}: {
  item: AmendedItem;
  other?: AmendedItem;
  children?: ReactNode;
}) {
  const hasNewType = item.type !== other.type;
  const hasNewOrder = item.order !== other.order;
  const highlight = (hasChanged: boolean) => (hasChanged ? 'font-bold text-warning' : 'text-muted');
  const placement = (
    <p className="mt-3 flex gap-4 border-t border-border pt-2 text-[13px]">
      {item.type && <span className={highlight(hasNewType)}>{item.type}</span>}
      <span className={highlight(hasNewOrder)}>Position {item.order}</span>
    </p>
  );
  return (
    <>
      <p className="text-[15px] leading-relaxed font-medium whitespace-pre-wrap">{children}</p>
      {/* An unchanged placement is a detail. A changed one is part of the amendment. */}
      {hasNewType || hasNewOrder ? placement : <ShownIn mode="professional">{placement}</ShownIn>}
    </>
  );
}

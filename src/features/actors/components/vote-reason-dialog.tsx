'use client';

import { Dialog, DialogBody } from '@/components/ui/dialog';
import { ExternalLink } from '@/components/ui/external-link';

import { useVoteReason } from '../hooks/use-vote-reason';
import { CHOICE_LABELS, titleOf } from '../lib/record-choices';
import type { RecordItem } from '../types';

import { VoteMark } from './vote-mark';

interface VoteReasonDialogProps {
  voterId: string;
  voterName: string;
  item: RecordItem;
  onClose: () => void;
}

/** What someone wrote about their vote. */
export function VoteReasonDialog({ voterId, voterName, item, onClose }: VoteReasonDialogProps) {
  const lookup = useVoteReason(item.id, voterId);
  const reason = lookup.state === 'ready' ? lookup.reason : null;
  const isUnreadable = lookup.state !== 'loading' && !reason?.paragraphs.length;
  return (
    <Dialog title={`Why ${voterName} voted this way`} description={titleOf(item)} onClose={onClose}>
      <DialogBody>
        {item.cast && (
          <p className="flex items-center gap-2 font-semibold">
            <VoteMark choice={item.cast.vote} />
            {CHOICE_LABELS[item.cast.vote]}
          </p>
        )}
        <div role="status">
          {lookup.state === 'loading' && <p className="mt-4 text-muted">Reading…</p>}
          {isUnreadable && (
            <p className="mt-4 text-muted">
              GovCircle could not read and check this text.
              {reason?.url && ' You can open it where it was published.'}
            </p>
          )}
        </div>
        {/* Plain text, because nothing that voters write may become markup. */}
        {reason?.paragraphs.map((paragraph) => (
          <p
            key={paragraph}
            className="mt-4 font-serif text-lg leading-relaxed break-words whitespace-pre-line"
          >
            {paragraph}
          </p>
        ))}
        <div className="mt-4">
          <ExternalLink href={reason?.url}>Open the original</ExternalLink>
        </div>
      </DialogBody>
    </Dialog>
  );
}

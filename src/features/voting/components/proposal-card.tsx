import Link from 'next/link';

import { LinkPending } from '@/components/motion/link-pending';
import { CopyableId } from '@/components/ui/copyable-id';
import { communityRoutes } from '@/config/routes';
import { ShownIn } from '@/features/view-mode/components/shown-in';
import { formatShortAda } from '@/lib/cardano/format';
import { formatDate } from '@/lib/dates';

import { PROPOSAL_TYPE_INFO } from '../lib/proposal-types';
import type { ProposalSummary } from '../types';

interface ProposalCardProps {
  communityId: string;
  proposal: ProposalSummary;
}

export function ProposalCard({ communityId, proposal }: ProposalCardProps) {
  const { id, network, type, title, abstract, closesAt, requested } = proposal;
  const { name, effect } = PROPOSAL_TYPE_INFO[type];
  return (
    <article className="relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface p-5 lift hover:border-primary">
      <p className="text-sm font-semibold text-primary">{name}</p>
      <h3 className="mt-1 line-clamp-3 text-lg leading-snug font-bold break-words">
        {/* The stretched link makes the whole card one target. */}
        <Link
          href={communityRoutes(communityId).proposal(id, network)}
          className="after:absolute after:inset-0 after:rounded-xl"
        >
          {title ?? 'Proposal without a readable title'}
          <LinkPending />
        </Link>
      </h3>
      <p className="mt-2 line-clamp-3 break-words text-muted">{abstract ?? effect}</p>
      <p className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-4 text-[15px]">
        <span className="font-semibold">Vote until {formatDate(closesAt)}</span>
        {requested && <span className="text-muted">Asks for {formatShortAda(BigInt(requested))} ADA</span>}
      </p>
      <ShownIn mode="professional">
        <div className="relative z-10 mt-3 border-t border-border">
          <CopyableId label="Governance action" value={id} />
        </div>
      </ShownIn>
    </article>
  );
}

import type { ReactNode } from 'react';

import { Card } from '@/components/ui/card';
import { CopyableId } from '@/components/ui/copyable-id';
import { Notice } from '@/components/ui/notice';
import { ShownIn } from '@/features/view-mode/components/shown-in';
import { formatShortAda } from '@/lib/cardano/format';
import { formatDateTime } from '@/lib/dates';

import { PROPOSAL_TYPE_INFO } from '../lib/proposal-types';
import type { Proposal } from '../types';

import { TallyList } from './tally-list';

/** Everything about one proposal. `children` is where the visitor votes. */
export function ProposalDetail({ proposal, children }: { proposal: Proposal; children: ReactNode }) {
  const { name, effect } = PROPOSAL_TYPE_INFO[proposal.type];
  const reasons = [
    { title: 'Why now', text: proposal.motivation },
    { title: 'Why this way', text: proposal.rationale },
  ];
  return (
    <article>
      <header className="mb-6">
        <p className="font-semibold text-primary">{name}</p>
        <h1 className="mt-1 max-w-[32ch] text-2xl font-extrabold tracking-tight break-words sm:text-4xl">
          {proposal.title ?? 'Proposal without a readable title'}
        </h1>
        <p className="mt-3 text-muted">
          {effect}
          {proposal.requested && ` This one asks for ${formatShortAda(BigInt(proposal.requested))} ADA.`}
        </p>
      </header>

      {/* Phones show the vote before the text, which can be very long. */}
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Card className="order-2 sm:!p-8 lg:order-1">
          <h2 className="text-xl font-bold">What it says</h2>
          {proposal.title === null && (
            <div className="mt-4">
              <Notice tone="warning">
                GovCircle could not read the author&apos;s text, or it is not the text that Cardano points to.
                Read it elsewhere before you vote.
              </Notice>
            </div>
          )}
          {proposal.abstract && <AuthorText>{proposal.abstract}</AuthorText>}
          {reasons.map(
            ({ title, text }) =>
              text && (
                <details key={title} className="mt-5 border-t border-border pt-3">
                  <summary className="min-h-11 cursor-pointer py-2 text-lg font-bold">{title}</summary>
                  <AuthorText>{text}</AuthorText>
                </details>
              ),
          )}
          <ShownIn mode="professional">
            <div className="mt-6 border-t border-border pt-2">
              <CopyableId label="Governance action" value={proposal.id} />
              <CopyableId label="Transaction" value={`${proposal.transactionHash}#${proposal.index}`} />
              <CopyableId label="Text" value={proposal.textUrl} />
              <CopyableId label="Hash of the text" value={proposal.textHash} />
              <p className="border-t border-border py-3 text-sm text-muted">
                Submitted in epoch {proposal.submittedEpoch} with a deposit of{' '}
                {formatShortAda(BigInt(proposal.deposit))} ADA
              </p>
            </div>
          </ShownIn>
        </Card>

        <div className="order-1 space-y-5 lg:order-2">
          {children}
          <Card>
            <h2 className="mb-1 text-xl font-bold">Votes so far</h2>
            <p className="mb-5 text-[15px] text-muted">
              {proposal.isOpen ? 'Open until' : 'Closed on'} {formatDateTime(proposal.closesAt)}
            </p>
            <TallyList tallies={proposal.tallies} />
          </Card>
        </div>
      </div>
    </article>
  );
}

/** Authors write Markdown. It is shown as plain text, because nothing they write may become markup. */
function AuthorText({ children }: { children: string }) {
  return (
    <p className="mt-4 max-w-[65ch] font-serif text-lg leading-relaxed break-words whitespace-pre-line">
      {children}
    </p>
  );
}

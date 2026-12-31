import { Notice } from '@/components/ui/notice';
import type { CardanoNetwork } from '@/lib/cardano/addresses';

import { getOpenProposals } from '../server/proposal-repository';

import { ProposalCard } from './proposal-card';

interface ProposalListProps {
  communityId: string;
  network: CardanoNetwork;
  limit?: number;
}

/** The proposals that are open now. Says so when the chain cannot be read. */
export async function ProposalList({ communityId, network, limit }: ProposalListProps) {
  const proposals = await getOpenProposals(network).catch((error: unknown) => {
    console.error('The open proposals are unavailable', error);
    return null;
  });
  if (!proposals) {
    return <Notice tone="error">The proposals could not be read from Cardano. Try again in a moment.</Notice>;
  }
  if (proposals.length === 0) return <p className="text-muted">Nothing is open for a vote right now.</p>;
  return (
    <div className="fade-in grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
      {proposals.slice(0, limit).map((proposal) => (
        <ProposalCard key={proposal.id} communityId={communityId} proposal={proposal} />
      ))}
    </div>
  );
}

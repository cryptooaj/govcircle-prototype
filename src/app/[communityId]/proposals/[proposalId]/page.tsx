import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { PageContainer } from '@/components/ui/page-container';
import { communityRoutes } from '@/config/routes';
import { networkFromParam } from '@/features/governance/lib/network-param';
import { PracticeNotice } from '@/features/voting/components/practice-notice';
import { ProposalDetail } from '@/features/voting/components/proposal-detail';
import { VotePanel } from '@/features/voting/components/vote-panel';
import { getProposal } from '@/features/voting/server/proposal-repository';

type Props = PageProps<'/[communityId]/proposals/[proposalId]'>;

async function readProposal({ params, searchParams }: Props) {
  const [{ communityId, proposalId }, { network }] = await Promise.all([params, searchParams]);
  return { communityId, proposal: await getProposal(networkFromParam(network), proposalId) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { proposal } = await readProposal(props);
  return { title: proposal?.title ?? 'Proposal' };
}

export default async function ProposalPage(props: Props) {
  const { communityId, proposal } = await readProposal(props);
  if (!proposal) notFound();
  const { id, network, type, title, transactionHash, index, isOpen } = proposal;
  return (
    <PageContainer>
      <Breadcrumbs
        parent={{ label: 'Proposals', href: communityRoutes(communityId).proposals(network) }}
        current={title ?? 'Proposal'}
      />
      <div className="space-y-5">
        {network === 'preprod' && <PracticeNotice />}
        <ProposalDetail proposal={proposal}>
          <VotePanel
            communityId={communityId}
            proposal={{ id, network, type, title, transactionHash, index, isOpen }}
          />
        </ProposalDetail>
      </div>
    </PageContainer>
  );
}

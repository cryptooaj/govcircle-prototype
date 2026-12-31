import type { Metadata } from 'next';
import { Suspense } from 'react';

import { PageContainer } from '@/components/ui/page-container';
import { PageHeader } from '@/components/ui/page-header';
import { communityRoutes } from '@/config/routes';
import { NetworkSwitch } from '@/features/governance/components/network-switch';
import { networkFromParam } from '@/features/governance/lib/network-param';
import { PracticeNotice } from '@/features/voting/components/practice-notice';
import { ProposalList } from '@/features/voting/components/proposal-list';
import { ProposalListSkeleton } from '@/features/voting/components/proposal-list-skeleton';

export const metadata: Metadata = { title: 'Proposals' };

export default async function ProposalsPage({ params, searchParams }: PageProps<'/[communityId]/proposals'>) {
  const { communityId } = await params;
  const network = networkFromParam((await searchParams).network);
  return (
    <PageContainer>
      <PageHeader title="Proposals" description="What Cardano is deciding now. Read, then vote.">
        <NetworkSwitch current={network} hrefOf={communityRoutes(communityId).proposals} />
      </PageHeader>
      <div className="space-y-5">
        {network === 'preprod' && <PracticeNotice />}
        <Suspense key={network} fallback={<ProposalListSkeleton count={4} />}>
          <ProposalList communityId={communityId} network={network} />
        </Suspense>
      </div>
    </PageContainer>
  );
}

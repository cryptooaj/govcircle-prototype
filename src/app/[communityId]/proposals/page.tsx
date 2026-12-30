import type { Metadata } from 'next';
import { Suspense } from 'react';

import { PageContainer } from '@/components/ui/page-container';
import { PageHeader } from '@/components/ui/page-header';
import { NetworkSwitch } from '@/features/voting/components/network-switch';
import { PracticeNotice } from '@/features/voting/components/practice-notice';
import { ProposalList } from '@/features/voting/components/proposal-list';
import { networkFromParam } from '@/features/voting/lib/network-param';

export const metadata: Metadata = { title: 'Proposals' };

export default async function ProposalsPage({ params, searchParams }: PageProps<'/[communityId]/proposals'>) {
  const { communityId } = await params;
  const network = networkFromParam((await searchParams).network);
  return (
    <PageContainer>
      <PageHeader title="Proposals" description="What Cardano is deciding now. Read, then vote.">
        <NetworkSwitch communityId={communityId} network={network} />
      </PageHeader>
      <div className="space-y-5">
        {network === 'preprod' && <PracticeNotice />}
        <Suspense key={network} fallback={<p className="text-muted">Reading proposals from Cardano…</p>}>
          <ProposalList communityId={communityId} network={network} />
        </Suspense>
      </div>
    </PageContainer>
  );
}

import type { Metadata } from 'next';

import { Notice } from '@/components/ui/notice';
import { PageContainer } from '@/components/ui/page-container';
import { PageHeader } from '@/components/ui/page-header';
import { communityRoutes } from '@/config/routes';
import { DelegationNotice } from '@/features/delegation/components/delegation-notice';
import { DelegationOptions } from '@/features/delegation/components/delegation-options';
import { NetworkSwitch } from '@/features/governance/components/network-switch';
import { networkFromParam } from '@/features/governance/lib/network-param';

export const metadata: Metadata = { title: 'Choose who votes for you' };

export default async function DelegationPage({
  params,
  searchParams,
}: PageProps<'/[communityId]/delegation'>) {
  const { communityId } = await params;
  const network = networkFromParam((await searchParams).network);
  return (
    <PageContainer>
      <PageHeader
        title="Choose who votes for you"
        description="Every ADA counts in Cardano's decisions. Decide who uses yours."
      >
        <NetworkSwitch current={network} hrefOf={communityRoutes(communityId).delegation} />
      </PageHeader>
      <div className="space-y-5">
        {network === 'preprod' && (
          <Notice tone="neutral">
            <strong>Practice.</strong> This is Cardano&apos;s test network, preprod. ADA there has no value,
            and anyone can be a representative.
          </Notice>
        )}
        <DelegationNotice network={network} />
        <DelegationOptions communityId={communityId} network={network} />
      </div>
    </PageContainer>
  );
}

import { Plus } from 'lucide-react';
import type { Metadata } from 'next';

import { ButtonLink } from '@/components/ui/button';
import { PageContainer } from '@/components/ui/page-container';
import { PageHeader } from '@/components/ui/page-header';
import { communityRoutes } from '@/config/routes';
import { OpinionBrowser } from '@/features/opinions/components/opinion-browser';
import { SampleNotice } from '@/features/opinions/components/sample-notice';
import { getOpinionSummaries } from '@/features/opinions/server/opinion-repository';

export const metadata: Metadata = { title: 'Opinions' };

export default async function OpinionsPage({ params }: PageProps<'/[communityId]/opinions'>) {
  const { communityId } = await params;
  return (
    <PageContainer>
      <PageHeader title="Opinions" description="What people want to change in the constitution, and why.">
        <ButtonLink href={communityRoutes(communityId).newOpinion} icon={<Plus size={18} />}>
          Write an opinion
        </ButtonLink>
      </PageHeader>
      <SampleNotice />
      <OpinionBrowser communityId={communityId} opinions={await getOpinionSummaries(communityId)} />
    </PageContainer>
  );
}

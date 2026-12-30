import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { PageContainer } from '@/components/ui/page-container';
import { communityRoutes } from '@/config/routes';
import { LocalOpinion } from '@/features/opinions/components/local-opinion';
import { OpinionDetail } from '@/features/opinions/components/opinion-detail';
import { SampleNotice } from '@/features/opinions/components/sample-notice';
import { isLocalOpinionId } from '@/features/opinions/lib/local-opinion-id';
import { getOpinion } from '@/features/opinions/server/opinion-repository';
import { getReferenceOptions } from '@/features/opinions/server/reference-options';

type Props = PageProps<'/[communityId]/opinions/[opinionId]'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { communityId, opinionId } = await params;
  const opinion = await getOpinion(communityId, opinionId);
  return { title: opinion ? `Opinion by ${opinion.author.username}` : 'Opinion' };
}

export default async function OpinionPage({ params }: Props) {
  const { communityId, opinionId } = await params;
  const references = await getReferenceOptions(communityId);
  const parent = { label: 'Opinions', href: communityRoutes(communityId).opinions };

  if (isLocalOpinionId(opinionId)) {
    return (
      <PageContainer>
        <Breadcrumbs parent={parent} current="Your opinion" />
        <LocalOpinion communityId={communityId} opinionId={opinionId} references={references} />
      </PageContainer>
    );
  }

  const opinion = await getOpinion(communityId, opinionId);
  if (!opinion) notFound();
  return (
    <PageContainer>
      <Breadcrumbs parent={parent} current={`Opinion by ${opinion.author.username}`} />
      <div className="space-y-5">
        <SampleNotice />
        <OpinionDetail opinion={opinion} references={references} />
      </div>
    </PageContainer>
  );
}

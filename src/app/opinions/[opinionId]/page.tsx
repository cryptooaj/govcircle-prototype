import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { PageContainer } from '@/components/ui/page-container';
import { LocalOpinion } from '@/features/opinions/components/local-opinion';
import { OpinionDetail } from '@/features/opinions/components/opinion-detail';
import { SampleNotice } from '@/features/opinions/components/sample-notice';
import { isLocalOpinionId } from '@/features/opinions/lib/local-opinion-id';
import { getOpinion } from '@/features/opinions/server/opinion-repository';
import { getReferenceOptions } from '@/features/opinions/server/reference-options';

type Props = PageProps<'/opinions/[opinionId]'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const opinion = await getOpinion((await params).opinionId);
  return { title: opinion ? `Opinion by ${opinion.author.username}` : 'Opinion' };
}

export default async function OpinionPage({ params }: Props) {
  const { opinionId } = await params;
  const references = await getReferenceOptions();
  const parent = { label: 'Opinions', href: '/opinions' } as const;

  if (isLocalOpinionId(opinionId)) {
    return (
      <PageContainer>
        <Breadcrumbs parent={parent} current="Your opinion" />
        <LocalOpinion opinionId={opinionId} references={references} />
      </PageContainer>
    );
  }

  const opinion = await getOpinion(opinionId);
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

import type { Metadata } from 'next';

import { PageContainer } from '@/components/ui/page-container';
import { VersionArchive } from '@/features/constitution/components/version-archive';
import { getVersionSummaries } from '@/features/constitution/server/constitution-repository';

export const metadata: Metadata = { title: 'Constitution versions' };

export default async function ConstitutionPage({ params }: PageProps<'/[communityId]/constitution'>) {
  const { communityId } = await params;
  return (
    <PageContainer>
      <VersionArchive versions={await getVersionSummaries(communityId)} />
    </PageContainer>
  );
}

import type { Metadata } from 'next';

import { PageContainer } from '@/components/ui/page-container';
import { VersionArchive } from '@/features/constitution/components/version-archive';
import { getVersionSummaries } from '@/features/constitution/server/constitution-repository';

export const metadata: Metadata = { title: 'Constitution versions' };

export default async function ConstitutionPage() {
  return (
    <PageContainer>
      <VersionArchive versions={await getVersionSummaries()} />
    </PageContainer>
  );
}

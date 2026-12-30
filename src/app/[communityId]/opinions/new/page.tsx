import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { PageContainer } from '@/components/ui/page-container';
import { communityRoutes } from '@/config/routes';
import { getLatestVersion } from '@/features/constitution/server/constitution-repository';
import { OpinionEditor } from '@/features/opinions/components/opinion-editor';
import { getPeople } from '@/features/people/server/people-repository';

export const metadata: Metadata = { title: 'New opinion' };

export default async function NewOpinionPage({ params }: PageProps<'/[communityId]/opinions/new'>) {
  const { communityId } = await params;
  const [constitution, people] = await Promise.all([getLatestVersion(communityId), getPeople()]);
  if (!constitution) notFound();
  return (
    <PageContainer>
      <Breadcrumbs
        parent={{ label: 'Opinions', href: communityRoutes(communityId).opinions }}
        current="New opinion"
      />
      <OpinionEditor constitution={constitution} people={people} />
    </PageContainer>
  );
}

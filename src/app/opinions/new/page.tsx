import type { Metadata } from 'next';

import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { PageContainer } from '@/components/ui/page-container';
import { getLatestVersion } from '@/features/constitution/server/constitution-repository';
import { OpinionEditor } from '@/features/opinions/components/opinion-editor';
import { getPeople } from '@/features/people/server/people-repository';

export const metadata: Metadata = { title: 'New opinion' };

export default async function NewOpinionPage() {
  const [constitution, people] = await Promise.all([getLatestVersion(), getPeople()]);
  return (
    <PageContainer>
      <Breadcrumbs parent={{ label: 'Opinions', href: '/opinions' }} current="New opinion" />
      <OpinionEditor constitution={constitution} people={people} />
    </PageContainer>
  );
}

import { Plus } from 'lucide-react';
import type { Metadata } from 'next';

import { ButtonLink } from '@/components/ui/button';
import { PageContainer } from '@/components/ui/page-container';
import { PageHeader } from '@/components/ui/page-header';
import { OpinionBrowser } from '@/features/opinions/components/opinion-browser';
import { SampleNotice } from '@/features/opinions/components/sample-notice';
import { getOpinionSummaries } from '@/features/opinions/server/opinion-repository';

export const metadata: Metadata = { title: 'Opinions' };

export default async function OpinionsPage() {
  return (
    <PageContainer>
      <PageHeader title="Opinions" description="What people want to change in the constitution, and why.">
        <ButtonLink href="/opinions/new" icon={<Plus size={18} />}>
          Write an opinion
        </ButtonLink>
      </PageHeader>
      <SampleNotice />
      <OpinionBrowser opinions={await getOpinionSummaries()} />
    </PageContainer>
  );
}

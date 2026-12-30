import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { PageContainer } from '@/components/ui/page-container';
import { ConstitutionText } from '@/features/constitution/components/constitution-text';
import { TableOfContents } from '@/features/constitution/components/table-of-contents';
import { VersionDetails } from '@/features/constitution/components/version-details';
import { getLatestVersion, getVersion } from '@/features/constitution/server/constitution-repository';
import { RecentOpinionsCard } from '@/features/opinions/components/recent-opinions-card';
import { getOpinionSummaries } from '@/features/opinions/server/opinion-repository';

type Props = PageProps<'/constitution/[version]'>;

const RECENT_OPINIONS = 3;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const version = await getVersion((await params).version);
  return version ? { title: version.label } : {};
}

export default async function ConstitutionVersionPage({ params }: Props) {
  const [version, latest, opinions] = await Promise.all([
    params.then((resolved) => getVersion(resolved.version)),
    getLatestVersion(),
    getOpinionSummaries(RECENT_OPINIONS),
  ]);
  if (!version) notFound();
  const isLatest = version.version === latest.version;

  return (
    <PageContainer>
      <Breadcrumbs parent={{ label: 'Constitution', href: '/constitution' }} current={version.label} />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[16rem_minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)_18rem]">
        <aside className="sticky top-22 hidden max-h-[calc(100dvh-7rem)] overflow-y-auto lg:block">
          <h2 className="mb-2 px-2 text-lg font-bold">Contents</h2>
          <TableOfContents parts={version.parts} />
        </aside>
        <ConstitutionText version={version} isLatest={isLatest} />
        <aside className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:col-start-2 xl:sticky xl:top-22 xl:col-start-3 xl:max-h-[calc(100dvh-7rem)] xl:grid-cols-1 xl:overflow-y-auto">
          <VersionDetails version={version} />
          {isLatest && <RecentOpinionsCard opinions={opinions} />}
        </aside>
      </div>
    </PageContainer>
  );
}

import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { LinkPending } from '@/components/motion/link-pending';
import { PageContainer } from '@/components/ui/page-container';
import { PageHeader } from '@/components/ui/page-header';
import { communityRoutes } from '@/config/routes';
import { AmendmentList } from '@/features/amendments/components/amendment-list';
import { compareVersions } from '@/features/amendments/lib/compare-versions';
import { getVersions } from '@/features/constitution/server/constitution-repository';

export const metadata: Metadata = { title: 'Changes' };

/** `?version=2` shows what version 2 changed compared with the one before it. */
export default async function ChangesPage({ params, searchParams }: PageProps<'/[communityId]/changes'>) {
  const { communityId } = await params;
  const versions = (await getVersions(communityId)).toReversed();
  const comparisons = versions.slice(1).map((after, index) => ({ before: versions[index]!, after }));

  const requested = (await searchParams).version;
  const current =
    requested === undefined
      ? comparisons.at(-1)
      : comparisons.find(({ after }) => String(after.version) === requested);
  if (!current) notFound();

  const amendments = compareVersions(current.before, current.after);

  return (
    <PageContainer>
      <PageHeader
        title="Changes"
        description="What was added, edited or removed between two versions of the constitution."
      />
      <nav className="mb-8 flex flex-wrap gap-2" aria-label="Versions to compare">
        {comparisons.map(({ before, after }) => (
          <Link
            key={after.version}
            href={communityRoutes(communityId).changesIn(after.version)}
            aria-current={after === current.after ? 'page' : undefined}
            className="flex min-h-12 items-center gap-2.5 rounded-lg border border-border bg-surface px-5 text-lg font-bold relative overflow-hidden text-muted press hover:border-primary hover:text-primary aria-[current]:border-primary aria-[current]:bg-primary aria-[current]:text-on-primary"
          >
            v{before.version}
            <ArrowRight size={18} aria-label="to" />v{after.version}
            <LinkPending />
          </Link>
        ))}
      </nav>
      {amendments.length > 0 ? (
        <AmendmentList amendments={amendments} showReasons={false} />
      ) : (
        <p className="py-16 text-center text-muted">These versions do not differ.</p>
      )}
    </PageContainer>
  );
}

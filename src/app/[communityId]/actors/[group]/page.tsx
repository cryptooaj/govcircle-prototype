import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { PageContainer } from '@/components/ui/page-container';
import { PageHeader } from '@/components/ui/page-header';
import { type ActorGroup, communityRoutes } from '@/config/routes';
import { ActorDirectory } from '@/features/actors/components/actor-directory';
import { CommitteeOverview } from '@/features/actors/components/committee-overview';
import { GroupTabs } from '@/features/actors/components/group-tabs';
import { isActorGroup } from '@/features/actors/lib/actor-groups';
import { parseDirectoryView } from '@/features/actors/lib/directory-view';

type Props = PageProps<'/[communityId]/actors/[group]'>;

const INTROS: Record<ActorGroup, { title: string; description: string }> = {
  dreps: {
    title: 'Representatives',
    description: 'They vote for everyone who chose them. See who really does, and why.',
  },
  pools: {
    title: 'Pool operators',
    description: 'They keep the network running, and vote on upgrades, the committee and security settings.',
  },
  committee: {
    title: 'Constitutional Committee',
    description: 'They check that what the others decide follows the constitution.',
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { group } = await params;
  return { title: isActorGroup(group) ? INTROS[group].title : 'Actors' };
}

export default async function ActorGroupPage({ params, searchParams }: Props) {
  const [{ communityId, group }, query] = await Promise.all([params, searchParams]);
  if (!isActorGroup(group)) notFound();
  return (
    <PageContainer>
      <PageHeader {...INTROS[group]}>
        <GroupTabs communityId={communityId} current={group} />
      </PageHeader>
      {group === 'dreps' && (
        <Link
          href={communityRoutes(communityId).delegation()}
          className="mb-4 inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline"
        >
          Choose who votes for you
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      )}
      <Suspense
        key={group}
        fallback={<p className="text-muted">Reading every vote from Cardano. This can take a few seconds…</p>}
      >
        {group === 'committee' ? (
          <CommitteeOverview communityId={communityId} />
        ) : (
          <ActorDirectory
            communityId={communityId}
            role={group === 'dreps' ? 'DRep' : 'SPO'}
            view={parseDirectoryView(query)}
          />
        )}
      </Suspense>
    </PageContainer>
  );
}

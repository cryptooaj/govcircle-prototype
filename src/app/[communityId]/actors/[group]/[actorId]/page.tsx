import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { PageContainer } from '@/components/ui/page-container';
import { communityRoutes } from '@/config/routes';
import { ActorProfile } from '@/features/actors/components/actor-profile';
import { MemberProfile } from '@/features/actors/components/member-profile';
import { isActorGroup } from '@/features/actors/lib/actor-groups';
import { actorName } from '@/features/actors/lib/actor-name';
import { getDrepDirectory, getPoolDirectory } from '@/features/actors/server/actor-repository';
import { getCommittee } from '@/features/actors/server/committee-repository';
import { shorten } from '@/lib/cardano/format';

type Props = PageProps<'/[communityId]/actors/[group]/[actorId]'>;

const LIST_NAMES = { dreps: 'Representatives', pools: 'Pool operators', committee: 'Committee' };

async function readActor({ params }: Props) {
  const { communityId, group, actorId } = await params;
  if (!isActorGroup(group)) notFound();
  const parent = { label: LIST_NAMES[group], href: communityRoutes(communityId).actorGroup(group) };

  if (group === 'committee') {
    const member = (await getCommittee()).members.find(({ id }) => id === actorId);
    if (!member) notFound();
    const profile = <MemberProfile communityId={communityId} member={member} />;
    return { parent, name: member.name ?? shorten(member.id), profile };
  }

  const directory = await (group === 'dreps' ? getDrepDirectory() : getPoolDirectory());
  const actor = directory.actors.find(({ id }) => id === actorId);
  if (!actor) notFound();
  const profile = <ActorProfile communityId={communityId} actor={actor} directory={directory} />;
  return { parent, name: actorName(actor), profile };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await readActor(props)).name };
}

export default async function ActorPage(props: Props) {
  const { parent, name, profile } = await readActor(props);
  return (
    <PageContainer>
      <Breadcrumbs parent={parent} current={name} />
      {profile}
    </PageContainer>
  );
}

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { PageTransition } from '@/components/motion/page-transition';
import { CommunityNavigation } from '@/features/communities/components/community-navigation';
import { getOpenCommunity } from '@/features/communities/server/community-repository';

type Props = LayoutProps<'/[communityId]'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const community = await getOpenCommunity((await params).communityId);
  if (!community) return {};
  return { title: { default: community.name, template: `%s | ${community.name} | GovCircle` } };
}

/** Checks the community once for every page below it. */
export default async function CommunityLayout({ children, params }: Props) {
  const community = await getOpenCommunity((await params).communityId);
  if (!community) notFound();
  return (
    <>
      <CommunityNavigation community={community} />
      <PageTransition watch="page">{children}</PageTransition>
    </>
  );
}

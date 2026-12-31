import { redirect } from 'next/navigation';

import { communityRoutes } from '@/config/routes';

/** Representatives come first, because everyone who holds ADA can choose one. */
export default async function ActorsPage({ params }: PageProps<'/[communityId]/actors'>) {
  redirect(communityRoutes((await params).communityId).actorGroup('dreps'));
}

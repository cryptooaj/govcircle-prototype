import type { Metadata } from 'next';
import { z } from 'zod';

import { PageContainer } from '@/components/ui/page-container';
import { OwnOpinions } from '@/features/opinions/components/own-opinions';
import { ProfileOverview } from '@/features/profile/components/profile-overview';

export const metadata: Metadata = { title: 'Your profile' };

const signInProblem = z.enum(['cancelled', 'failed']).nullable().catch(null);

export default async function ProfilePage({ searchParams }: PageProps<'/profile'>) {
  const { signIn } = await searchParams;
  return (
    <PageContainer>
      <ProfileOverview signInProblem={signInProblem.parse(signIn)}>
        <OwnOpinions />
      </ProfileOverview>
    </PageContainer>
  );
}

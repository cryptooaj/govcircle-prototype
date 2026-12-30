import type { Metadata } from 'next';

import { PageContainer } from '@/components/ui/page-container';
import { OwnOpinions } from '@/features/opinions/components/own-opinions';
import { ProfileOverview } from '@/features/profile/components/profile-overview';

export const metadata: Metadata = { title: 'Your profile' };

export default function ProfilePage() {
  return (
    <PageContainer>
      <ProfileOverview>
        <OwnOpinions />
      </ProfileOverview>
    </PageContainer>
  );
}

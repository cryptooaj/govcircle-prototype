import type { Metadata } from 'next';

import { PageContainer } from '@/components/ui/page-container';
import { OwnOpinions } from '@/features/opinions/components/own-opinions';
import { WalletOverview } from '@/features/wallet/components/wallet-overview';

export const metadata: Metadata = { title: 'Wallet' };

export default function WalletPage() {
  return (
    <PageContainer>
      <WalletOverview>
        <OwnOpinions />
      </WalletOverview>
    </PageContainer>
  );
}

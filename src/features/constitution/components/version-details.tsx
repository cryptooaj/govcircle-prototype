import { Card } from '@/components/ui/card';
import { ExternalLink } from '@/components/ui/external-link';
import { ShownIn } from '@/features/view-mode/components/shown-in';

import type { ConstitutionVersionSummary } from '../types';

import { ChainRecord } from './chain-record';
import { VoteResults } from './vote-results';

export function VersionDetails({ version }: { version: ConstitutionVersionSummary }) {
  return (
    <Card>
      <h2 className="mb-4 text-lg font-bold">About this version</h2>
      <VoteResults votes={version.votes} />
      <div className="mt-5 border-t border-border pt-3">
        <ShownIn mode="professional">
          <ChainRecord version={version} />
        </ShownIn>
        <ExternalLink href={version.anchorUrl}>Original document</ExternalLink>
      </div>
    </Card>
  );
}

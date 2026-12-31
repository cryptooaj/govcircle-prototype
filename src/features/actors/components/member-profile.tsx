import { Card } from '@/components/ui/card';
import { CopyableId } from '@/components/ui/copyable-id';
import { Stat, StatList } from '@/components/ui/stat';
import { ShownIn } from '@/features/view-mode/components/shown-in';
import { shorten } from '@/lib/cardano/format';
import { formatDate, formatMonth } from '@/lib/dates';

import type { CommitteeMember } from '../types';

import { ParticipationStats } from './participation-stats';
import { ProfileHeader } from './profile-header';
import { VotingRecord } from './voting-record';

/** Everything about one member of the Constitutional Committee. */
export function MemberProfile({ communityId, member }: { communityId: string; member: CommitteeMember }) {
  const name = member.name ?? shorten(member.id);
  return (
    <article>
      <ProfileHeader role="CC" id={member.id} name={name} status={member.isCurrent ? null : 'Former member'}>
        <p>Checks that what others decide follows the constitution. A yes means it does.</p>
      </ProfileHeader>
      <div className="space-y-5">
        <StatList>
          <ParticipationStats participation={member} record={member.record} />
          <Stat
            label={member.isCurrent ? 'Term ends' : 'Last vote'}
            value={formatMonth(member.endsAt)}
            detail={member.firstVotedAt && `First vote on ${formatDate(member.firstVotedAt)}.`}
          />
        </StatList>
        <VotingRecord communityId={communityId} voterId={member.id} voterName={name} record={member.record} />
        <ShownIn mode="professional">
          <Card>
            <h2 className="mb-2 text-xl font-bold">On the chain</h2>
            <CopyableId label="Hot id" value={member.id} />
            {member.coldId && <CopyableId label="Cold id" value={member.coldId} />}
          </Card>
        </ShownIn>
      </div>
    </article>
  );
}

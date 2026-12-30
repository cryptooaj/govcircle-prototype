import Link from 'next/link';

import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { communityRoutes } from '@/config/routes';

import type { OpinionSummary } from '../types';

import { OpinionStatusBadge } from './opinion-status-badge';

/** A short list for the side of another page. */
export function RecentOpinionsCard({ opinions }: { opinions: OpinionSummary[] }) {
  return (
    <Card>
      <h2 className="text-lg font-bold">Recent opinions</h2>
      <p className="mb-2 text-sm text-muted">Sample content</p>
      <ul className="-mx-2">
        {opinions.map(({ id, communityId, author, status }) => (
          <li key={id}>
            <Link
              href={communityRoutes(communityId).opinion(id)}
              className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-hover"
            >
              <Avatar src={author.avatarUrl} size="md" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{author.username}</span>
                <span className="block truncate text-sm text-muted">{author.handle}</span>
              </span>
              <OpinionStatusBadge status={status} />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

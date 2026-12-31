import { ButtonLink } from '@/components/ui/button';
import { type ActorGroup, communityRoutes } from '@/config/routes';

import { type DirectoryView, PAGE_SIZE, toQueryString } from '../lib/directory-view';

interface PaginationProps {
  communityId: string;
  group: ActorGroup;
  view: DirectoryView;
  total: number;
}

export function Pagination({ communityId, group, view, total }: PaginationProps) {
  const pages = Math.ceil(total / PAGE_SIZE);
  if (pages <= 1) return null;
  const hrefOf = (page: number) =>
    communityRoutes(communityId).actorGroup(group, toQueryString({ ...view, page }));
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-3">
      <div className="w-28">
        {view.page > 1 && (
          <ButtonLink href={hrefOf(view.page - 1)} variant="secondary">
            Previous
          </ButtonLink>
        )}
      </div>
      <p className="text-sm text-muted">
        Page {view.page} of {pages}
      </p>
      <div className="w-28 text-right">
        {view.page < pages && (
          <ButtonLink href={hrefOf(view.page + 1)} variant="secondary">
            Next
          </ButtonLink>
        )}
      </div>
    </nav>
  );
}

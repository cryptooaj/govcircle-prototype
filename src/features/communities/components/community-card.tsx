import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { LinkPending } from '@/components/motion/link-pending';
import { ExternalLink } from '@/components/ui/external-link';
import { communityRoutes } from '@/config/routes';

import type { Community } from '../types';

const CARD = 'relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface p-5';
/** The stretched link makes the whole card one target. */
const STRETCHED = 'after:absolute after:inset-0 after:rounded-xl';

export function CommunityCard({ community }: { community: Community }) {
  const { id, name, constitutionTitle, summary, isOpen, sourceUrl } = community;

  if (isOpen) {
    return (
      <article className={`${CARD} border-2 !border-primary lift hover:bg-surface-muted sm:p-6`}>
        <p className="mb-2 text-sm font-semibold text-success">Open on GovCircle</p>
        <h3 className="text-2xl font-extrabold tracking-tight">
          <Link href={communityRoutes(id).overview} className={STRETCHED}>
            {name}
            <LinkPending />
          </Link>
        </h3>
        <p className="mt-1.5 text-muted">{summary}</p>
        <p className="mt-5 flex items-center gap-1.5 font-semibold text-primary" aria-hidden="true">
          Enter
          <ArrowRight size={17} />
        </p>
      </article>
    );
  }
  return (
    <article className={`${CARD} lift hover:border-primary`}>
      <h3 className="text-lg font-bold">{name}</h3>
      <p className="mt-1 mb-3 text-[15px] text-muted">{summary}</p>
      <ExternalLink href={sourceUrl} className={`mt-auto text-[15px] ${STRETCHED}`}>
        <span className="sr-only">{constitutionTitle}: </span>Read the original
      </ExternalLink>
    </article>
  );
}

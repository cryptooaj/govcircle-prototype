import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { LinkPending } from '@/components/motion/link-pending';
import { communityRoutes } from '@/config/routes';
import { ShownIn } from '@/features/view-mode/components/shown-in';

import type { ConstitutionVersionSummary } from '../types';

import { ChainRecord } from './chain-record';
import { EnactmentDate } from './enactment-date';
import { VoteResults } from './vote-results';

interface VersionCardProps {
  version: ConstitutionVersionSummary;
  isLatest: boolean;
}

export function VersionCard({ version, isLatest }: VersionCardProps) {
  return (
    <article className="group relative grid gap-6 overflow-hidden rounded-xl border border-border bg-surface p-5 lift hover:border-primary sm:p-6 lg:grid-cols-[1fr_20rem] lg:gap-10">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-bold">
            {/* The stretched link makes the whole card one target. */}
            <Link
              href={communityRoutes(version.communityId).version(version.version)}
              className="after:absolute after:inset-0 after:rounded-xl"
            >
              {version.label}
              <LinkPending />
            </Link>
          </h2>
          {isLatest && (
            <span className="rounded-full bg-primary px-3 py-0.5 text-sm font-semibold text-on-primary">
              Latest
            </span>
          )}
        </div>
        <p className="mt-2 text-muted">
          In force since <EnactmentDate epoch={version.enactedEpoch} />
        </p>
        <ShownIn mode="professional">
          {/* Above the stretched link, so the copy buttons work. */}
          <div className="relative z-10 mt-4">
            <ChainRecord version={version} />
          </div>
        </ShownIn>
        <p className="mt-5 flex items-center gap-1.5 font-semibold text-primary" aria-hidden="true">
          Read this version
          <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
        </p>
      </div>
      <div className="self-center">
        <VoteResults votes={version.votes} />
      </div>
    </article>
  );
}

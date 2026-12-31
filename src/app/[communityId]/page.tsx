import { ArrowRight, BookOpen, GitCompare, MessagesSquare } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { ButtonLink } from '@/components/ui/button';
import { CircleMark } from '@/components/ui/circle-mark';
import { communityRoutes } from '@/config/routes';
import { getOpenCommunity } from '@/features/communities/server/community-repository';
import { ChainRecord } from '@/features/constitution/components/chain-record';
import { EnactmentDate } from '@/features/constitution/components/enactment-date';
import { VoteResults } from '@/features/constitution/components/vote-results';
import { getLatestVersion } from '@/features/constitution/server/constitution-repository';
import { CurrentEpoch } from '@/features/governance/components/current-epoch';
import { OpinionCard } from '@/features/opinions/components/opinion-card';
import { SampleNotice } from '@/features/opinions/components/sample-notice';
import { getOpinionSummaries } from '@/features/opinions/server/opinion-repository';
import { RoleGuide } from '@/features/people/components/role-guide';
import { ShownIn } from '@/features/view-mode/components/shown-in';
import { ProposalList } from '@/features/voting/components/proposal-list';
import { ProposalListSkeleton } from '@/features/voting/components/proposal-list-skeleton';

const RECENT_OPINIONS = 4;
const CLOSING_PROPOSALS = 2;

export default async function CommunityOverviewPage({ params }: PageProps<'/[communityId]'>) {
  const { communityId } = await params;
  const [community, latest, opinions] = await Promise.all([
    getOpenCommunity(communityId),
    getLatestVersion(communityId),
    getOpinionSummaries(communityId, RECENT_OPINIONS),
  ]);
  if (!community || !latest) notFound();
  const routes = communityRoutes(communityId);
  const latestHref = routes.version(latest.version);

  const steps = [
    {
      icon: BookOpen,
      title: 'Read it',
      text: 'The full text, article by article, with a contents list that stays beside you.',
      action: 'Open the constitution',
      href: latestHref,
    },
    {
      icon: GitCompare,
      title: 'See what changed',
      text: 'Two versions side by side, with every added, edited and removed rule marked.',
      action: 'Compare versions',
      href: routes.changes,
    },
    {
      icon: MessagesSquare,
      title: 'Propose a change',
      text: 'Link your reasoning to the exact rule you would amend, then discuss it with others.',
      action: 'Write an opinion',
      href: routes.newOpinion,
    },
  ];

  return (
    <>
      <section className="relative overflow-hidden bg-brand text-white">
        <CircleMark
          isRippling
          className="pointer-events-none absolute top-1/2 -right-[38%] w-[95%] -translate-y-1/2 text-brand-soft opacity-60 sm:-right-[12%] sm:w-[58%] sm:opacity-100 lg:right-[2%] lg:w-[min(42%,34rem)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:py-24 lg:px-8 lg:py-32">
          <h1 className="max-w-[14ch] text-4xl leading-[1.05] font-extrabold tracking-tight sm:text-6xl">
            The {community.constitutionTitle} belongs to you
          </h1>
          <p className="mt-5 max-w-[46ch] text-lg text-white/90 sm:text-xl">
            Read every version, see what changed between them, and argue for what should change next.
          </p>
          <div className="mt-8 flex flex-col gap-3 text-center font-bold sm:flex-row">
            <Link
              href={latestHref}
              className="rounded-lg border-2 border-white bg-white px-6 py-2.5 text-brand press hover:bg-white/90"
            >
              Read the constitution
            </Link>
            <Link
              href={routes.proposals()}
              className="rounded-lg border-2 border-white/70 bg-brand px-6 py-2.5 press hover:border-white"
            >
              See open votes
            </Link>
          </div>
          <ShownIn mode="professional">
            <div className="mt-8 min-h-6 text-white/90">
              <Suspense>
                <CurrentEpoch />
              </Suspense>
            </div>
          </ShownIn>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 lg:px-8 lg:py-16">
        <section className="grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.title} className="flex flex-col items-start">
              <step.icon size={28} className="mb-3 text-primary" aria-hidden="true" />
              <h2 className="text-xl font-bold">{step.title}</h2>
              <p className="mt-1.5 mb-3 text-muted">{step.text}</p>
              <Link
                href={step.href}
                className="group mt-auto flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline"
              >
                {step.action}
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          ))}
        </section>

        <section>
          <div className="mb-4 flex items-end justify-between gap-4">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Open for a vote</h2>
            <Link
              href={routes.proposals()}
              className="flex min-h-11 shrink-0 items-center font-semibold text-primary hover:underline"
            >
              All proposals
            </Link>
          </div>
          <Suspense fallback={<ProposalListSkeleton count={CLOSING_PROPOSALS} />}>
            <ProposalList communityId={communityId} network="mainnet" limit={CLOSING_PROPOSALS} />
          </Suspense>
        </section>

        <section className="grid grid-cols-[minmax(0,1fr)] gap-8 rounded-2xl border border-border bg-surface p-6 sm:p-8 lg:grid-cols-2 lg:gap-14">
          <div>
            <p className="font-semibold text-muted">Latest version in this archive</p>
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight">{latest.label}</h2>
            <p className="mt-2 mb-5 text-muted">
              In force since <EnactmentDate epoch={latest.enactedEpoch} />
            </p>
            <ButtonLink href={routes.constitution} variant="secondary">
              See all versions
            </ButtonLink>
          </div>
          <div className="self-center">
            <VoteResults votes={latest.votes} />
          </div>
          <ShownIn mode="professional">
            <div className="lg:col-span-2">
              <ChainRecord version={latest} />
            </div>
          </ShownIn>
        </section>

        <ShownIn mode="general">
          <RoleGuide />
        </ShownIn>

        <section>
          <div className="mb-4 flex items-end justify-between gap-4">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Under discussion</h2>
            <Link
              href={routes.opinions}
              className="flex min-h-11 shrink-0 items-center font-semibold text-primary hover:underline"
            >
              All opinions
            </Link>
          </div>
          <SampleNotice />
          <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
            {opinions.map((opinion) => (
              <OpinionCard key={opinion.id} opinion={opinion} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

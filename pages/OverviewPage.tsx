import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, GitCompare, MessagesSquare } from 'lucide-react';
import { CircleMark } from '../components/Brand/CircleMark';
import { Button } from '../components/Button/Button';
import { Navigate } from '../components/Navbar/navigation';
import { OpinionCard } from '../components/Opinion/OpinionCard';
import { SampleNotice } from '../components/Status/SampleNotice';
import { VotingBar } from '../components/Voting/VotingBar';
import { useUser } from '../contexts/UserContext';
import { opinionData } from '../data/opinions';
import { fetchCurrentEpoch } from '../lib/cardano/koios';
import { latestVersion, shortTitle } from '../lib/versions';

export const OverviewPage: React.FC<{ onNavigate: Navigate }> = ({ onNavigate }) => {
  const { isConnected, setWalletModalOpen } = useUser();
  const [epoch, setEpoch] = useState<number | null>(null);
  const { meta } = latestVersion;
  const recent = [...opinionData].sort((a, b) => b.updatedTimestamp - a.updatedTimestamp).slice(0, 4);

  useEffect(() => {
    fetchCurrentEpoch()
      .then(setEpoch)
      .catch((error) => console.warn('Current epoch is unavailable', error));
  }, []);

  const steps = [
    {
      icon: BookOpen,
      title: 'Read it',
      text: 'The full text, article by article, with a contents list that stays beside you.',
      action: 'Open the constitution',
      go: () => onNavigate('version-detail', latestVersion.id),
    },
    {
      icon: GitCompare,
      title: 'See what changed',
      text: 'Two versions side by side, with every added, edited and removed rule marked.',
      action: 'Compare versions',
      go: () => onNavigate('changelog'),
    },
    {
      icon: MessagesSquare,
      title: 'Propose a change',
      text: 'Link your reasoning to the exact rule you would amend, then discuss it with others.',
      action: isConnected ? 'Write an opinion' : 'Connect your wallet',
      go: () => (isConnected ? onNavigate('new-opinion') : setWalletModalOpen(true)),
    },
  ];

  return (
    <>
      {/* The logo's cobalt, fixed in both themes. */}
      <section className="relative overflow-hidden bg-[#0047b3] text-white">
        <CircleMark className="pointer-events-none absolute top-1/2 -right-[38%] w-[95%] -translate-y-1/2 text-[#3a7be8] opacity-60 sm:-right-[12%] sm:w-[58%] sm:opacity-100 lg:right-[2%] lg:w-[min(42%,34rem)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:py-24 lg:px-8 lg:py-32">
          <h1 className="max-w-[14ch] text-4xl leading-[1.05] font-extrabold tracking-tight sm:text-6xl">
            The Cardano Constitution belongs to you
          </h1>
          <p className="mt-5 max-w-[46ch] text-lg text-white/90 sm:text-xl">
            Read every version, see what changed between them, and argue for what should change next.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => onNavigate('version-detail', latestVersion.id)}
              className="min-h-12 rounded-lg bg-white px-6 font-bold text-[#0047b3] transition-colors hover:bg-white/90"
            >
              Read the constitution
            </button>
            <button
              type="button"
              onClick={() => onNavigate('opinion')}
              className="min-h-12 rounded-lg border-2 border-white/70 bg-[#0047b3] px-6 font-bold transition-colors hover:border-white"
            >
              Browse opinions
            </button>
          </div>
          {epoch !== null && <p className="mt-8 text-white/90">Cardano is in epoch {epoch}.</p>}
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 lg:px-8 lg:py-16">
        <section className="grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.title} className="flex flex-col items-start">
              <step.icon size={28} className="mb-3 text-primary" aria-hidden="true" />
              <h2 className="text-xl font-bold">{step.title}</h2>
              <p className="mt-1.5 mb-3 text-textSecondary">{step.text}</p>
              <button
                type="button"
                onClick={step.go}
                className="mt-auto flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline"
              >
                {step.action}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          ))}
        </section>

        <section className="grid grid-cols-[minmax(0,1fr)] gap-8 rounded-2xl border border-border bg-surface-primary p-6 sm:p-8 lg:grid-cols-2 lg:gap-14">
          <div>
            <p className="font-semibold text-textSecondary">Latest version in this archive</p>
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight">{shortTitle(meta.title)}</h2>
            <p className="mt-2 text-textSecondary">Enacted in epoch {meta.enactedEpoch}</p>
            <Button className="mt-5" onClick={() => onNavigate('version-history')} variant="secondary">
              See all versions
            </Button>
          </div>
          <div className="space-y-5 self-center">
            <VotingBar label="Constitutional Committee" stats={meta.votingResults.CC} />
            <VotingBar label="DReps" stats={meta.votingResults.DRep} />
          </div>
        </section>

        <section>
          <div className="mb-4 flex items-end justify-between gap-4">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Under discussion</h2>
            <button
              type="button"
              onClick={() => onNavigate('opinion')}
              className="min-h-11 shrink-0 font-semibold text-primary hover:underline"
            >
              All opinions
            </button>
          </div>
          <SampleNotice />
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            {recent.map((opinion) => (
              <OpinionCard key={opinion.id} opinion={opinion} onClick={(o) => onNavigate('opinion-detail', o.id)} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
};

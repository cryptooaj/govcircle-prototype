import { Suspense } from 'react';

import { ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ExternalLink } from '@/components/ui/external-link';
import { communityRoutes } from '@/config/routes';
import { ALWAYS_ABSTAIN, ALWAYS_NO_CONFIDENCE } from '@/features/governance/lib/standing-choices';
import type { CardanoNetwork } from '@/lib/cardano/addresses';
import { GOVTOOL_URL } from '@/lib/cardano/tool-links';

import { canDelegateOn } from '../lib/delegation-networks';

import { DelegateButton } from './delegate-button';
import { RepresentativeList } from './representative-list';

const STANDING_CHOICES = [
  {
    id: ALWAYS_ABSTAIN,
    title: 'Stay out of votes',
    text: 'Your ADA is not counted in the votes of representatives, for or against.',
  },
  {
    id: ALWAYS_NO_CONFIDENCE,
    title: 'No confidence',
    text: 'You do not trust the current committee. Your ADA counts as yes on motions of no confidence, and as no on everything else.',
  },
];

interface DelegationOptionsProps {
  communityId: string;
  network: CardanoNetwork;
}

/** The three things that an ADA holder can do with their voting power. */
export function DelegationOptions({ communityId, network }: DelegationOptionsProps) {
  const isOpen = canDelegateOn(network);
  const { delegation, actorGroup } = communityRoutes(communityId);
  return (
    <div className="space-y-8">
      {!isOpen && (
        <Card>
          <h2 className="text-xl font-bold">Choosing here opens soon</h2>
          <p className="mt-1 max-w-[65ch] text-muted">
            It is tried with real wallets on the test network first. You can practise that now. For real
            votes, look at the representatives here and choose one on GovTool.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <ButtonLink href={delegation('preprod')}>Practise choosing</ButtonLink>
            <ExternalLink href={GOVTOOL_URL[network]}>Open GovTool</ExternalLink>
          </div>
        </Card>
      )}

      <div
        className={
          isOpen ? 'grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[1.7fr_1fr]' : 'space-y-8'
        }
      >
        <section aria-labelledby="representatives">
          <h2 id="representatives" className="text-2xl font-bold">
            Someone who votes for you
          </h2>
          <p className="mt-1 mb-4 max-w-[65ch] text-muted">
            A representative reads the proposals and votes with your ADA. You can change your mind at any
            time.
          </p>
          {isOpen && (
            <a
              href="#standing-choices"
              className="-mt-3 mb-2 inline-flex min-h-11 items-center font-semibold text-primary hover:underline lg:hidden"
            >
              Or choose nobody in particular
            </a>
          )}
          {network === 'mainnet' ? (
            <ButtonLink href={actorGroup('dreps')} variant="secondary">
              See all representatives and how they vote
            </ButtonLink>
          ) : (
            <Suspense fallback={<p className="text-muted">Reading the representatives from Cardano…</p>}>
              <RepresentativeList network={network} />
            </Suspense>
          )}
        </section>

        <section aria-labelledby="standing-choices">
          <h2 id="standing-choices" className="text-2xl font-bold">
            Nobody in particular
          </h2>
          <p className="mt-1 mb-4 max-w-[65ch] text-muted">
            These also count as a choice, which Cardano asks for before you can take out staking rewards.
          </p>
          <ul className={isOpen ? 'space-y-4' : 'grid gap-4 md:grid-cols-2'}>
            {STANDING_CHOICES.map(({ id, title, text }) => (
              <li key={id}>
                <Card className="flex h-full flex-col">
                  <h3 className="text-lg font-bold">{title}</h3>
                  <p className="mt-1 text-muted">{text}</p>
                  {isOpen && (
                    <div className="mt-auto pt-4">
                      <DelegateButton network={network} choice={{ id, name: null }} />
                    </div>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

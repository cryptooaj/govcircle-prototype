'use client';

import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { communityRoutes } from '@/config/routes';
import { AmendmentDialog } from '@/features/amendments/components/amendment-dialog';
import { ProposedChanges } from '@/features/amendments/components/proposed-changes';
import type { ConstitutionVersion } from '@/features/constitution/types';
import type { Person } from '@/features/people/types';
import { useProfile } from '@/features/profile/components/profile-provider';
import { ConnectPrompt } from '@/features/wallet/components/connect-prompt';

import type { OpinionContent } from '../types';

import { EventCard } from './event-card';
import { EventDialog } from './event-dialog';
import { useOpinionSession } from './opinion-session-provider';

const MAX_INTENT_LENGTH = 10_000;

interface OpinionEditorProps {
  /** The version that amendments apply to. */
  constitution: ConstitutionVersion;
  people: Person[];
}

export function OpinionEditor({ constitution, people }: OpinionEditorProps) {
  const router = useRouter();
  const { viewer } = useProfile();
  const session = useOpinionSession();
  const [content, setContent] = useState<OpinionContent>(session.draft);
  const [openDialog, setOpenDialog] = useState<'amendment' | 'event' | null>(null);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const intentField = useRef<HTMLTextAreaElement>(null);

  if (!viewer) {
    return (
      <ConnectPrompt
        title="Connect to write an opinion"
        text="Opinions are published under your wallet, so readers know who is speaking."
      />
    );
  }

  const { intent, events, amendments } = content;
  const change = (changes: Partial<OpinionContent>) => {
    setContent((current) => ({ ...current, ...changes }));
    setMessage(null);
  };

  const saveDraft = () => {
    session.saveDraft(content);
    setMessage({ text: 'Draft saved until you close or reload this tab.', isError: false });
  };

  const publish = () => {
    if (!intent.trim()) {
      setMessage({ text: 'Write what you want to change and why before you publish.', isError: true });
      intentField.current?.focus();
      return;
    }
    const { communityId } = constitution;
    session.publish(communityId, { ...content, intent: intent.trim() }, viewer);
    router.push(communityRoutes(communityId).opinions);
  };

  return (
    <>
      <PageHeader
        title="Write an opinion"
        description="Say what should change, then link it to the exact text you would amend."
      />

      <div className="space-y-5">
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
          <Card>
            <label htmlFor="intent" className="text-xl font-bold">
              What do you want to change, and why?
            </label>
            <textarea
              ref={intentField}
              id="intent"
              value={intent}
              maxLength={MAX_INTENT_LENGTH}
              onChange={(event) => change({ intent: event.target.value })}
              placeholder="The problem you see, what you propose, and who it helps"
              className="field mt-3 min-h-64 resize-y leading-relaxed"
            />
          </Card>
          <Card>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold">Events</h2>
              <Button variant="secondary" icon={<Plus size={17} />} onClick={() => setOpenDialog('event')}>
                Add event
              </Button>
            </div>
            {events.length === 0 && (
              <p className="mt-3 text-muted">
                Optional. Invite people to a call or a live session about your idea.
              </p>
            )}
            <div className="mt-4 space-y-4 empty:hidden">
              {events.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onRemove={() => change({ events: events.filter((other) => other !== event) })}
                />
              ))}
            </div>
          </Card>
        </div>

        <ProposedChanges
          amendments={amendments}
          onAdd={() => setOpenDialog('amendment')}
          onRemove={(amendment) => change({ amendments: amendments.filter((other) => other !== amendment) })}
        />

        <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center">
          <p className="flex items-center gap-2 text-muted">
            <Avatar src={viewer.avatarUrl} />
            Posting as <strong className="text-foreground">{viewer.username}</strong>
          </p>
          <p
            role="status"
            className={`sm:mr-2 sm:ml-auto ${message?.isError ? 'text-error' : 'text-success'}`}
          >
            {message?.text}
          </p>
          <Button variant="secondary" onClick={saveDraft}>
            Save draft
          </Button>
          <Button onClick={publish}>Publish opinion</Button>
        </div>
      </div>

      {openDialog === 'amendment' && (
        <AmendmentDialog
          constitution={constitution}
          onSave={(amendment) => change({ amendments: [...amendments, amendment] })}
          onClose={() => setOpenDialog(null)}
        />
      )}
      {openDialog === 'event' && (
        <EventDialog
          author={viewer}
          people={people}
          onSave={(event) => change({ events: [...events, event] })}
          onClose={() => setOpenDialog(null)}
        />
      )}
    </>
  );
}

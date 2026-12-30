import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { AmendmentSection } from '../components/Amendment/AmendmentSection';
import { CircleMark } from '../components/Brand/CircleMark';
import { Button } from '../components/Button/Button';
import { Card } from '../components/Card/Card';
import { EventCard } from '../components/Event/EventCard';
import { AmendmentModal } from '../components/Modals/AmendmentModal';
import { EventModal } from '../components/Modals/EventModal';
import { PageHeader } from '../components/Page/PageHeader';
import { useUser } from '../contexts/UserContext';
import { draftOpinion } from '../data/draftOpinion';
import { opinionData } from '../data/opinions';

const EMPTY_DRAFT = { intent: '', ruleAmendments: [], constitutionContentAmendments: [], events: [] };

export const NewOpinionPage: React.FC<{ onPublish: () => void }> = ({ onPublish }) => {
  const { user, setWalletModalOpen } = useUser();
  const [intent, setIntent] = useState(draftOpinion.intent);
  const [ruleAmendments, setRuleAmendments] = useState(draftOpinion.ruleAmendments);
  const [contentAmendments, setContentAmendments] = useState(draftOpinion.constitutionContentAmendments);
  const [events, setEvents] = useState(draftOpinion.events);
  const [openModal, setOpenModal] = useState<'amendment' | 'event' | null>(null);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  if (!user) {
    return (
      <div className="mx-auto max-w-lg py-10 text-center">
        <CircleMark className="mx-auto mb-6 size-32 text-primary" />
        <h1 className="text-3xl font-extrabold tracking-tight">Connect to write an opinion</h1>
        <p className="mt-3 mb-6 text-textSecondary">Opinions are published under your wallet, so readers know who is speaking.</p>
        <Button onClick={() => setWalletModalOpen(true)}>Connect wallet</Button>
      </div>
    );
  }

  const content = { intent: intent.trim(), ruleAmendments, constitutionContentAmendments: contentAmendments, events };

  const saveDraft = () => {
    Object.assign(draftOpinion, content);
    setMessage({ text: 'Draft saved until you close or reload this tab.', isError: false });
  };

  const publish = () => {
    if (!content.intent) {
      setMessage({ text: 'Write what you want to change and why before you publish.', isError: true });
      document.getElementById('intent')?.focus();
      return;
    }
    const now = Date.now();
    const today = new Date(now).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    opinionData.unshift({
      ...content,
      id: `op-${now}`,
      owner: { username: user.username, handle: user.handle, avatar: user.avatar, roles: user.roles },
      status: 'Live',
      comments: [],
      createdDate: today,
      createdTimestamp: now,
      updatedDate: today,
      updatedTimestamp: now,
      isMine: true,
    });
    Object.assign(draftOpinion, EMPTY_DRAFT);
    onPublish();
  };

  return (
    <>
      {openModal === 'amendment' && (
        <AmendmentModal
          onClose={() => setOpenModal(null)}
          onSaveRule={(amendment) => setRuleAmendments([...ruleAmendments, amendment])}
          onSaveContent={(amendment) => setContentAmendments([...contentAmendments, amendment])}
        />
      )}
      {openModal === 'event' && (
        <EventModal onClose={() => setOpenModal(null)} onSave={(event) => setEvents([...events, event])} />
      )}

      <PageHeader title="Write an opinion" description="Say what should change, then link it to the exact text you would amend." />

      <div className="space-y-5">
        <div className="grid items-start grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[1.5fr_1fr]">
          <Card>
            <label htmlFor="intent" className="text-xl font-bold">
              What do you want to change, and why?
            </label>
            <textarea
              id="intent"
              value={intent}
              onChange={(event) => {
                setIntent(event.target.value);
                setMessage(null);
              }}
              placeholder="The problem you see, what you propose, and who it helps"
              className="field mt-3 min-h-64 resize-y leading-relaxed"
            />
          </Card>
          <Card>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold">Events</h2>
              <Button variant="secondary" iconLeft={<Plus size={17} />} onClick={() => setOpenModal('event')}>
                Add event
              </Button>
            </div>
            {events.length === 0 && (
              <p className="mt-3 text-textSecondary">Optional. Invite people to a call or a live session about your idea.</p>
            )}
            <div className="mt-4 space-y-4 empty:hidden">
              {events.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onDelete={() => setEvents(events.filter((other) => other !== event))}
                  onCancel={() =>
                    setEvents(events.map((other) => (other === event ? { ...event, status: 'Canceled' } : other)))
                  }
                />
              ))}
            </div>
          </Card>
        </div>

        <AmendmentSection
          ruleAmendments={ruleAmendments}
          contentAmendments={contentAmendments}
          readOnly={false}
          onAdd={() => setOpenModal('amendment')}
          onDeleteRule={(index) => setRuleAmendments(ruleAmendments.filter((_, i) => i !== index))}
          onDeleteContent={(index) => setContentAmendments(contentAmendments.filter((_, i) => i !== index))}
        />

        <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center">
          <p className="flex items-center gap-2 text-textSecondary">
            <img src={user.avatar} alt="" className="size-8 rounded-full border border-border" />
            Posting as <strong className="text-textPrimary">{user.username}</strong>
          </p>
          <p role="status" className={`sm:mr-2 sm:ml-auto ${message?.isError ? 'text-error' : 'text-success'}`}>
            {message?.text}
          </p>
          <Button variant="secondary" onClick={saveDraft}>
            Save draft
          </Button>
          <Button onClick={publish}>Publish opinion</Button>
        </div>
      </div>
    </>
  );
};

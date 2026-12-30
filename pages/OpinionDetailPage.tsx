import React, { useState } from 'react';
import { AmendmentSection } from '../components/Amendment/AmendmentSection';
import { Card } from '../components/Card/Card';
import { CommentsSection } from '../components/Comments/CommentsSection';
import { EventCard } from '../components/Event/EventCard';
import { Navigate } from '../components/Navbar/navigation';
import { RoleBadge } from '../components/RoleBadge/RoleBadge';
import { SampleNotice } from '../components/Status/SampleNotice';
import { StatusBadge } from '../components/Status/StatusBadge';
import { useUser } from '../contexts/UserContext';
import { Comment, Opinion } from '../types';

interface OpinionDetailPageProps {
  opinion: Opinion;
  onNavigate: Navigate;
}

const toggle = (users: string[], user: string) =>
  users.includes(user) ? users.filter((name) => name !== user) : [...users, user];

export const OpinionDetailPage: React.FC<OpinionDetailPageProps> = ({ opinion, onNavigate }) => {
  const { user } = useUser();
  const [comments, setComments] = useState<Comment[]>(opinion.comments);
  const { owner, events } = opinion;

  const saveComments = (next: Comment[]) => {
    setComments(next);
    // The prototype has no server: keep the change on the shared object so it survives navigation.
    opinion.comments = next;
  };

  const handleInteraction = (commentId: number, action: 'like' | 'dislike' | 'favorite') => {
    if (!user) return;
    const me = user.username;
    saveComments(
      comments.map((comment) => {
        if (comment.id !== commentId) return comment;
        const without = (users: string[]) => users.filter((name) => name !== me);
        if (action === 'favorite') return { ...comment, favorites: toggle(comment.favorites, me) };
        return action === 'like'
          ? { ...comment, likes: toggle(comment.likes, me), dislikes: without(comment.dislikes) }
          : { ...comment, dislikes: toggle(comment.dislikes, me), likes: without(comment.likes) };
      }),
    );
  };

  return (
    <div className="space-y-5">
      {!opinion.isMine && <SampleNotice />}
      <div className={`grid items-start grid-cols-[minmax(0,1fr)] gap-5 ${events.length > 0 ? 'lg:grid-cols-[1.5fr_1fr]' : ''}`}>
        <Card className="sm:!p-8">
          <div className="flex flex-wrap items-center gap-4">
            <img src={owner.avatar} alt="" className="size-16 rounded-full border border-border object-cover" />
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-extrabold tracking-tight break-words sm:text-3xl">{owner.username}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-textSecondary">{owner.handle}</span>
                {owner.roles.map((role) => (
                  <RoleBadge key={role.type} role={role} />
                ))}
              </div>
            </div>
            <StatusBadge status={opinion.status} />
          </div>
          <p className="mt-6 max-w-[65ch] font-serif text-xl leading-relaxed whitespace-pre-line">{opinion.intent}</p>
          <p className="mt-6 text-[15px] text-textSecondary">
            Created {opinion.createdDate.replace(' - ', ', ')}. Updated {opinion.updatedDate.replace(' - ', ', ')}.
          </p>
        </Card>

        {events.length > 0 && (
          <Card>
            <h2 className="mb-4 text-xl font-bold">Events</h2>
            <div className="space-y-4">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </Card>
        )}
      </div>

      <AmendmentSection ruleAmendments={opinion.ruleAmendments} contentAmendments={opinion.constitutionContentAmendments} />

      <CommentsSection
        comments={comments}
        amendmentCount={opinion.ruleAmendments.length + opinion.constitutionContentAmendments.length}
        currentUser={user}
        onAddComment={(comment) => saveComments([comment, ...comments])}
        onNavigate={(view, id) => onNavigate(view as 'version-detail', id)}
        onInteraction={handleInteraction}
      />
    </div>
  );
};

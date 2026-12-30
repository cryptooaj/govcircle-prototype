import React from 'react';
import { Opinion } from '../../types';
import { RoleBadge } from '../RoleBadge/RoleBadge';
import { StatusBadge } from '../Status/StatusBadge';

interface OpinionCardProps {
  opinion: Opinion;
  onClick: (opinion: Opinion) => void;
}

export const OpinionCard: React.FC<OpinionCardProps> = ({ opinion, onClick }) => {
  const { owner } = opinion;
  const changes = opinion.ruleAmendments.length + opinion.constitutionContentAmendments.length;

  return (
    <article className="relative rounded-xl border border-border bg-surface-primary p-5 transition-colors hover:border-primary">
      <div className="flex items-start gap-3">
        <img src={owner.avatar} alt="" className="size-11 shrink-0 rounded-full border border-border object-cover" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-bold">
            {/* The stretched button makes the whole card one target. */}
            <button
              type="button"
              onClick={() => onClick(opinion)}
              className="max-w-full truncate text-left after:absolute after:inset-0 after:rounded-xl"
            >
              {owner.username}
            </button>
          </h3>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[15px] text-textSecondary">{owner.handle}</span>
            {owner.roles.map((role) => (
              <RoleBadge key={role.type} role={role} />
            ))}
          </div>
        </div>
        <StatusBadge status={opinion.status} />
      </div>
      <p className="mt-4 line-clamp-3 leading-relaxed">{opinion.intent}</p>
      <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-textSecondary">
        <span>
          {changes} proposed {changes === 1 ? 'change' : 'changes'}
        </span>
        <span>
          {opinion.comments.length} {opinion.comments.length === 1 ? 'comment' : 'comments'}
        </span>
        <span>Updated {opinion.updatedDate.replace(' - ', ', ')}</span>
      </p>
    </article>
  );
};

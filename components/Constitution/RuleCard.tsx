import React, { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { ConstitutionContent, Rule } from '../../types';

interface RuleCardProps {
  content: ConstitutionContent;
  allRules: Rule[];
  level?: number;
  /** Ids that must be open because the reader jumped to something inside them. */
  expandedIds: string[];
  activeId?: string;
}

/** One part of the constitution with its rules, and its own parts nested inside. */
export const RuleCard: React.FC<RuleCardProps> = ({ content, allRules, level = 0, expandedIds, activeId }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const id = String(content.id);
  const hasChildren = content.children.length > 0;
  const rules = allRules.filter((rule) => rule.constitutionContentId === content.id).sort((a, b) => a.order - b.order);
  const Heading = level === 0 ? 'h2' : level === 1 ? 'h3' : 'h4';

  useEffect(() => {
    if (expandedIds.includes(id)) setIsExpanded(true);
  }, [expandedIds, id]);

  return (
    <section
      id={id}
      className={`rounded-lg transition-colors ${level === 0 ? 'border-t border-border pt-8 first:border-0' : 'pt-5'} ${
        activeId === id ? 'bg-primary/5 shadow-[0_0_0_0.75rem] shadow-primary/5' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <Heading className={`font-bold ${level === 0 ? 'text-xl sm:text-2xl' : level === 1 ? 'text-lg' : 'text-base text-primary'}`}>
          {content.title}
        </Heading>
        {hasChildren && (
          <button
            type="button"
            aria-expanded={isExpanded}
            aria-label={`${isExpanded ? 'Hide' : 'Show'} the parts of ${content.title}`}
            onClick={() => setIsExpanded(!isExpanded)}
            className="-my-1.5 flex size-11 shrink-0 items-center justify-center rounded-lg text-textSecondary hover:bg-hover hover:text-textPrimary"
          >
            <ChevronDown size={20} className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>

      {rules.map((rule) => (
        <p key={rule.id} className="mt-3 max-w-[68ch] font-serif text-[1.075rem] leading-[1.7] whitespace-pre-line">
          {rule.content}
        </p>
      ))}

      {hasChildren && isExpanded && (
        <div>
          {content.children.map((child) => (
            <RuleCard
              key={child.id}
              content={child}
              allRules={allRules}
              level={level + 1}
              expandedIds={expandedIds}
              activeId={activeId}
            />
          ))}
        </div>
      )}
    </section>
  );
};

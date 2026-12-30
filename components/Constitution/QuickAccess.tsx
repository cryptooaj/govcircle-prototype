import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { ConstitutionContent } from '../../types';

interface ListProps {
  items: ConstitutionContent[];
  activeId?: string;
  onNavigate: (id: string) => void;
  depth?: number;
}

const ContentsList: React.FC<ListProps> = ({ items, activeId, onNavigate, depth = 0 }) => {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  return (
    <ul className={depth > 0 ? 'ml-3 border-l border-border pl-1' : ''}>
      {items.map((item) => {
        const isExpanded = expandedId === item.id;
        const isActive = activeId === String(item.id);
        return (
          <li key={item.id}>
            <div className={`flex items-start rounded-md ${isActive ? 'bg-primary/10 text-primary' : 'hover:bg-hover'}`}>
              <button
                type="button"
                aria-current={isActive ? 'location' : undefined}
                onClick={() => onNavigate(String(item.id))}
                className="min-h-10 flex-1 px-2 py-2 text-left text-[15px] leading-snug"
              >
                {item.title}
              </button>
              {item.children.length > 0 && (
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-label={`Show parts of ${item.title}`}
                  onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  className="flex size-10 shrink-0 items-center justify-center text-textSecondary"
                >
                  <ChevronDown size={17} className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                </button>
              )}
            </div>
            {isExpanded && (
              <ContentsList items={item.children} activeId={activeId} onNavigate={onNavigate} depth={depth + 1} />
            )}
          </li>
        );
      })}
    </ul>
  );
};

export const QuickAccess: React.FC<Omit<ListProps, 'depth'>> = ({ items, activeId, onNavigate }) => (
  <nav aria-label="Contents">
    <button
      type="button"
      aria-current={activeId === 'preamble' ? 'location' : undefined}
      onClick={() => onNavigate('preamble')}
      className={`min-h-10 w-full rounded-md px-2 py-2 text-left text-[15px] ${
        activeId === 'preamble' ? 'bg-primary/10 text-primary' : 'hover:bg-hover'
      }`}
    >
      Preamble
    </button>
    <ContentsList items={items} activeId={activeId} onNavigate={onNavigate} />
  </nav>
);

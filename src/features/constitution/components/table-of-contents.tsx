'use client';

import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

import { partAnchor, PREAMBLE_ANCHOR } from '../lib/part-anchor';
import type { ConstitutionPart } from '../types';

type ContentsPart = Pick<ConstitutionPart, 'id' | 'title' | 'children'>;

interface ContentsListProps {
  parts: ContentsPart[];
  activeAnchor: string;
  onSelect: (anchor: string) => void;
}

const ITEM = 'min-h-10 flex-1 px-2 py-2 text-[15px] leading-snug';

/** One level of the contents. One item can be open at a time. */
function ContentsList({ parts, activeAnchor, onSelect }: ContentsListProps) {
  const [openId, setOpenId] = useState<number | null>(null);

  return (
    <ul>
      {parts.map((part) => {
        const anchor = partAnchor(part.id);
        const isOpen = openId === part.id;
        const isActive = activeAnchor === anchor;
        return (
          <li key={part.id}>
            <div
              className={`flex items-start rounded-md ${isActive ? 'bg-primary/10 text-primary' : 'hover:bg-hover'}`}
            >
              <a
                href={`#${anchor}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={() => onSelect(anchor)}
                className={ITEM}
              >
                {part.title}
              </a>
              {part.children.length > 0 && (
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-label={`Show parts of ${part.title}`}
                  onClick={() => setOpenId(isOpen ? null : part.id)}
                  className="flex size-10 shrink-0 items-center justify-center text-muted"
                >
                  <ChevronDown size={17} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
              )}
            </div>
            {isOpen && (
              <div className="enter ml-3 border-l border-border pl-1">
                <ContentsList parts={part.children} activeAnchor={activeAnchor} onSelect={onSelect} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

interface TableOfContentsProps {
  parts: ContentsPart[];
  /** Called when the visitor chooses an entry. */
  onNavigate?: () => void;
}

export function TableOfContents({ parts, onNavigate }: TableOfContentsProps) {
  const [activeAnchor, setActiveAnchor] = useState('');
  const isPreambleActive = activeAnchor === PREAMBLE_ANCHOR;

  const select = (anchor: string) => {
    setActiveAnchor(anchor);
    onNavigate?.();
  };

  return (
    <nav aria-label="Contents">
      <a
        href={`#${PREAMBLE_ANCHOR}`}
        aria-current={isPreambleActive ? 'location' : undefined}
        onClick={() => select(PREAMBLE_ANCHOR)}
        className={`block rounded-md ${ITEM} ${isPreambleActive ? 'bg-primary/10 text-primary' : 'hover:bg-hover'}`}
      >
        Preamble
      </a>
      <ContentsList parts={parts} activeAnchor={activeAnchor} onSelect={select} />
    </nav>
  );
}

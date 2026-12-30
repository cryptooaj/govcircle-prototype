'use client';

import { ChevronRight, FileText, Scale } from 'lucide-react';
import { useState } from 'react';

import type { ConstitutionPart, Rule } from '@/features/constitution/types';

import type { AmendmentTarget } from '../lib/amendment-form';

interface TargetPickerProps {
  parts: ConstitutionPart[];
  rulesByPart: Map<number, Rule[]>;
  /** With `rule`, parts only open and close. With `part`, rules are not shown. */
  pick: 'rule' | 'part';
  target: AmendmentTarget | null;
  onPick: (target: AmendmentTarget) => void;
}

const itemClasses = (isPicked: boolean) =>
  `flex min-h-10 flex-1 items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors ${
    isPicked ? 'bg-primary/15 text-primary' : 'text-muted hover:bg-hover hover:text-foreground'
  }`;

/** The constitution as a tree. One branch per level can be open. */
export function TargetPicker({ parts, rulesByPart, pick, target, onPick }: TargetPickerProps) {
  const [openId, setOpenId] = useState<number | null>(null);

  return (
    <ul>
      {parts.map((part) => {
        const rules = pick === 'rule' ? (rulesByPart.get(part.id) ?? []) : [];
        const canOpen = part.children.length > 0 || rules.length > 0;
        const isOpen = openId === part.id;
        const isPicked = target?.kind === 'part' && target.part.id === part.id;
        const toggle = () => setOpenId(isOpen ? null : part.id);
        const chevron = (
          <ChevronRight
            size={16}
            className={`shrink-0 transition-transform ${isOpen ? 'rotate-90' : ''}`}
            aria-hidden="true"
          />
        );

        return (
          <li key={part.id}>
            <div className="flex items-start">
              {pick === 'rule' ? (
                <button
                  type="button"
                  disabled={!canOpen}
                  aria-expanded={isOpen}
                  onClick={toggle}
                  className={`${itemClasses(false)} disabled:opacity-50`}
                >
                  <span className="flex-1">{part.title}</span>
                  {canOpen && chevron}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    aria-pressed={isPicked}
                    onClick={() => {
                      onPick({ kind: 'part', part });
                      if (canOpen) setOpenId(part.id);
                    }}
                    className={itemClasses(isPicked)}
                  >
                    {part.title}
                  </button>
                  {canOpen && (
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-label={`Show parts of ${part.title}`}
                      onClick={toggle}
                      className="flex size-10 shrink-0 items-center justify-center rounded-md text-muted hover:bg-hover"
                    >
                      {chevron}
                    </button>
                  )}
                </>
              )}
            </div>

            {isOpen && (
              <div className="ml-4 border-l border-border pl-1">
                {rules.length > 0 && (
                  <ul>
                    {rules.map((rule) => {
                      const isRulePicked = target?.kind === 'rule' && target.rule === rule;
                      return (
                        <li key={rule.id} className="flex">
                          <button
                            type="button"
                            aria-pressed={isRulePicked}
                            onClick={() => onPick({ kind: 'rule', rule })}
                            className={itemClasses(isRulePicked)}
                          >
                            <Scale size={14} className="shrink-0 self-start mt-0.5" aria-hidden="true" />
                            <span className="line-clamp-2">{rule.content}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <TargetPicker
                  parts={part.children}
                  rulesByPart={rulesByPart}
                  pick={pick}
                  target={target}
                  onPick={onPick}
                />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Lets a new part be placed beside the articles rather than inside one. */
export function TopLevelOption({ isPicked, onPick }: { isPicked: boolean; onPick: () => void }) {
  return (
    <div className="mb-1 flex">
      <button type="button" aria-pressed={isPicked} onClick={onPick} className={itemClasses(isPicked)}>
        <FileText size={16} aria-hidden="true" />
        Top level of the constitution
      </button>
    </div>
  );
}

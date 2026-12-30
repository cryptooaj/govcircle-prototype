import { ChevronDown } from 'lucide-react';

import { partAnchor } from '../lib/part-anchor';
import type { ConstitutionPart, Rule } from '../types';

import { ConstitutionProse } from './constitution-prose';

const LEVELS = [
  { heading: 'h2', className: 'text-xl sm:text-2xl' },
  { heading: 'h3', className: 'text-lg' },
  { heading: 'h4', className: 'text-base text-primary' },
] as const;

interface ConstitutionSectionProps {
  part: ConstitutionPart;
  rulesByPart: Map<number, Rule[]>;
  depth?: number;
}

/**
 * One part of the constitution with its rules and the parts inside it. A part that holds others is a
 * `<details>` element, so the browser opens it by itself when a link leads to something inside.
 */
export function ConstitutionSection({ part, rulesByPart, depth = 0 }: ConstitutionSectionProps) {
  const { heading: Heading, className } = LEVELS[Math.min(depth, LEVELS.length - 1)]!;
  const heading = <Heading className={`font-bold ${className}`}>{part.title}</Heading>;
  const rules = rulesByPart.get(part.id)?.map((rule) => (
    <ConstitutionProse key={rule.id} className="mt-3">
      {rule.content}
    </ConstitutionProse>
  ));

  return (
    <section
      id={partAnchor(part.id)}
      className={`rounded-lg transition-colors target:bg-primary/5 target:shadow-[0_0_0_0.75rem] target:shadow-primary/5 ${
        depth === 0 ? 'border-t border-border pt-8 first:border-0' : 'pt-5'
      }`}
    >
      {part.children.length === 0 ? (
        <>
          {heading}
          {rules}
        </>
      ) : (
        <details open>
          <summary className="flex cursor-pointer list-none items-start justify-between gap-3 rounded-lg [&::-webkit-details-marker]:hidden">
            {heading}
            <span className="-my-1.5 flex size-11 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-hover hover:text-foreground">
              <ChevronDown
                size={20}
                className="transition-transform [[open]>summary_&]:rotate-180"
                aria-hidden="true"
              />
            </span>
          </summary>
          {rules}
          {part.children.map((child) => (
            <ConstitutionSection key={child.id} part={child} rulesByPart={rulesByPart} depth={depth + 1} />
          ))}
        </details>
      )}
    </section>
  );
}

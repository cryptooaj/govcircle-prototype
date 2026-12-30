'use client';

import { BookOpen, Check, Microscope } from 'lucide-react';

import type { ViewMode } from '../types';

import { useViewMode } from './view-mode-provider';

const OPTIONS: { mode: ViewMode; name: string; text: string; icon: typeof BookOpen }[] = [
  {
    mode: 'general',
    name: 'General',
    text: 'Plain words and dates. Addresses, hashes and epochs stay out of the way.',
    icon: BookOpen,
  },
  {
    mode: 'professional',
    name: 'Professional',
    text: 'Everything on chain: addresses, transactions, script hashes, ids and epochs, in full.',
    icon: Microscope,
  },
];

export function ViewModeOptions({ onChoose }: { onChoose?: () => void }) {
  const { viewMode, setViewMode } = useViewMode();
  return (
    <div role="group" aria-label="View" className="grid gap-3">
      {OPTIONS.map(({ mode, name, text, icon: Icon }) => (
        <button
          key={mode}
          type="button"
          aria-pressed={mode === viewMode}
          onClick={() => {
            setViewMode(mode);
            onChoose?.();
          }}
          className="group flex items-start gap-3 rounded-xl border-2 border-border p-4 text-left transition-colors hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary/5"
        >
          <Icon size={22} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
          <span className="flex-1">
            <span className="block text-lg font-bold">{name}</span>
            <span className="mt-0.5 block text-[15px] text-muted">{text}</span>
          </span>
          <Check size={20} className="invisible text-primary group-aria-pressed:visible" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

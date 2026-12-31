import type { LucideIcon } from 'lucide-react';
import { useId } from 'react';

import { ActiveMark } from '@/components/motion/active-mark';

interface SegmentedControlProps<Value extends string> {
  label: string;
  /** The label is still read aloud. */
  isLabelHidden?: boolean;
  options: { value: Value; label: string; icon?: LucideIcon }[];
  value: Value;
  onChange: (value: Value) => void;
}

/** A choice between a few options that are all visible. */
export function SegmentedControl<Value extends string>({
  label,
  isLabelHidden = false,
  options,
  value,
  onChange,
}: SegmentedControlProps<Value>) {
  const id = useId();
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      {!isLabelHidden && (
        <span className="w-24 text-sm font-semibold" aria-hidden="true">
          {label}
        </span>
      )}
      <div className="isolate flex rounded-lg border border-border bg-surface-muted p-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
            className={`relative flex min-h-9 items-center gap-2 rounded-md px-3 text-sm font-semibold transition-colors sm:px-4 ${
              option.value === value ? 'text-on-primary' : 'text-muted hover:text-foreground'
            }`}
          >
            {option.icon && <option.icon size={16} aria-hidden="true" />}
            {option.label}
            {option.value === value && (
              <ActiveMark group={id} className="inset-0 -z-10 rounded-md bg-primary" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

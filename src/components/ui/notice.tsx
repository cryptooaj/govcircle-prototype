import { FlaskConical, type LucideIcon, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

const TONES: Record<'neutral' | 'warning' | 'error', { icon: LucideIcon; className: string }> = {
  neutral: { icon: FlaskConical, className: 'border border-border bg-surface-muted text-sm' },
  warning: { icon: TriangleAlert, className: 'bg-warning/10 text-warning' },
  error: { icon: TriangleAlert, className: 'enter bg-error/10 text-error' },
};

export function Notice({ tone, children }: { tone: keyof typeof TONES; children: ReactNode }) {
  const { icon: Icon, className } = TONES[tone];
  return (
    <p
      role={tone === 'error' ? 'alert' : undefined}
      className={`flex items-start gap-3 rounded-lg px-4 py-3 ${className}`}
    >
      <Icon
        size={18}
        className={`mt-0.5 shrink-0 ${tone === 'neutral' ? 'text-primary' : ''}`}
        aria-hidden="true"
      />
      <span>{children}</span>
    </p>
  );
}

import type { ReactNode } from 'react';

interface FormFieldProps {
  label: string;
  hint?: string;
  className?: string;
  /** One input, select or textarea. */
  children: ReactNode;
}

export function FormField({ label, hint, className = '', children }: FormFieldProps) {
  return (
    <label className={`block text-sm font-semibold ${className}`}>
      <span className="mb-1 flex justify-between gap-3">
        {label}
        {hint && <span className="font-normal text-muted">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

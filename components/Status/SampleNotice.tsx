import React from 'react';
import { FlaskConical } from 'lucide-react';

/** Opinions in this prototype carry real community names, so say plainly that the words are not theirs. */
export const SampleNotice: React.FC = () => (
  <p className="flex items-start gap-3 rounded-lg border border-border bg-surface-secondary px-4 py-3 text-sm text-textPrimary">
    <FlaskConical size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
    <span>
      <strong>Sample content.</strong> The opinions, comments, votes and events here were written for this prototype.
      They are not statements by the people shown.
    </span>
  </p>
);

'use client';

import { useLinkStatus } from 'next/link';

/** A line along the lower edge of a card or tab while its page is on the way. Belongs inside a `Link`. */
export function LinkPending() {
  const { pending } = useLinkStatus();
  return pending ? (
    <span aria-hidden="true" className="pending-line absolute inset-x-0 bottom-0 z-10 h-0.5 bg-secondary" />
  ) : null;
}

'use client';

import { useEffect } from 'react';

import { Button } from '@/components/ui/button';

/** Shown when a page fails. It never shows the cause, which may hold internal details. */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="text-3xl font-extrabold tracking-tight">Something went wrong</h1>
      <p className="mt-3 mb-6 text-muted">This page could not be shown. Nothing was lost in your wallet.</p>
      <Button onClick={reset}>Try again</Button>
      {error.digest && <p className="mt-6 text-sm text-muted">Reference: {error.digest}</p>}
    </div>
  );
}

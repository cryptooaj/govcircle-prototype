import type { ReactNode } from 'react';

/** The frame of an ordinary page. `PageTransition` lets what lies directly inside it arrive in a wave. */
export function PageContainer({ children }: { children: ReactNode }) {
  return (
    <div data-page-blocks className="mx-auto max-w-7xl px-4 py-6 lg:px-8 lg:py-8">
      {children}
    </div>
  );
}

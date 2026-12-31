'use client';

import { X } from 'lucide-react';
import { type ReactNode, useId, useLayoutEffect, useRef } from 'react';

import { playExit } from '@/components/motion/play-exit';

import { IconButton } from './button';

const LAYOUTS = {
  /** A sheet from the bottom on phones, a small window elsewhere. */
  small:
    'mt-auto mb-0 max-w-full rounded-t-2xl dialog-sheet sm:dialog-window sm:m-auto sm:max-w-md sm:rounded-2xl max-h-[92dvh]',
  medium: 'm-auto max-w-[min(42rem,calc(100vw-1.5rem))] max-h-[92dvh] rounded-2xl dialog-window',
  large: 'm-auto h-[92dvh] max-w-[min(72rem,calc(100vw-1.5rem))] max-h-none rounded-2xl dialog-window',
  /** A panel along the left edge. */
  drawer: 'm-0 h-dvh max-h-none max-w-[min(18rem,85vw)] dialog-drawer',
};

interface DialogProps {
  title: string;
  description?: string;
  layout?: keyof typeof LAYOUTS;
  onClose: () => void;
  children: ReactNode;
}

/**
 * A modal window. Render it to open it and remove it to close it. The browser keeps focus inside,
 * makes the page behind inert and handles Escape.
 */
export function Dialog({ title, description, layout = 'medium', onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => {
      // Closing before removal returns focus to where it was.
      dialog.close();
      playExit(dialog);
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // The dialog itself is only hit through its backdrop, because the content covers it.
        if (event.target === event.currentTarget) onClose();
      }}
      className={`w-full overflow-hidden border border-border bg-surface text-foreground shadow-2xl backdrop:bg-black/60 ${LAYOUTS[layout]}`}
    >
      <div className="flex h-full max-h-[inherit] flex-col">
        <header className="flex shrink-0 items-start justify-between gap-4 px-5 pt-4 pb-3 sm:px-6">
          <div className="pt-1.5">
            <h2 id={titleId} className="text-2xl font-bold">
              {title}
            </h2>
            {description && <p className="mt-1 text-muted">{description}</p>}
          </div>
          <IconButton label="Close" icon={<X size={20} />} onClick={onClose} className="-mr-2" />
        </header>
        {children}
      </div>
    </dialog>
  );
}

/** The part of a dialog that scrolls. */
export function DialogBody({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`min-h-0 flex-1 overflow-y-auto px-5 pt-1 pb-5 sm:px-6 sm:pb-6 ${className}`}>
      {children}
    </div>
  );
}

export function DialogFooter({ children }: { children: ReactNode }) {
  return (
    <footer className="flex shrink-0 justify-end gap-3 border-t border-border px-5 py-4 sm:px-6">
      {children}
    </footer>
  );
}

import { prefersReducedMotion } from '@/lib/prefers-reduced-motion';

/**
 * Lets a dialog leave visibly. Call it while React removes the dialog. The same element comes back for the length
 * of its exit, out of reach of pointer, keyboard and screen readers, and the page below can already be used.
 */
export function playExit(dialog: HTMLDialogElement) {
  if (prefersReducedMotion()) return;
  // Taking an element out of the page forgets how far it was scrolled.
  const scrolled = [...dialog.querySelectorAll('*')]
    .filter(({ scrollTop }) => scrollTop > 0)
    .map((element) => ({ element, top: element.scrollTop }));

  queueMicrotask(() => {
    if (dialog.isConnected) return;
    dialog.inert = true;
    dialog.ariaHidden = 'true';
    // A popover shows above everything, as the dialog did, without holding the focus.
    dialog.popover = 'manual';
    dialog.dataset.leaving = '';
    document.body.append(dialog);
    dialog.showPopover();
    for (const { element, top } of scrolled) element.scrollTop = top;
    void Promise.allSettled(dialog.getAnimations().map(({ finished }) => finished)).then(() =>
      dialog.remove(),
    );
  });
}

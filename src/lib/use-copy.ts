import { useEffect, useState } from 'react';

const CONFIRMATION_MS = 1_500;

/** Copies text, and says for a moment that it worked. */
export function useCopy(text: string) {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timeout = setTimeout(() => setIsCopied(false), CONFIRMATION_MS);
    return () => clearTimeout(timeout);
  }, [isCopied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
    } catch (error) {
      console.warn('Could not copy', error);
    }
  };

  return { isCopied, copy };
}

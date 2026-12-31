/** Returns a function to await before each call. It lets `limit` calls start in any window, and the rest wait in line. */
export function createPacer(limit: number, windowMs: number): () => Promise<void> {
  /** When the latest calls start, at most `limit` of them, oldest first. */
  const starts: number[] = [];
  return async () => {
    const now = Date.now();
    const start = starts.length < limit ? now : Math.max(now, starts.shift()! + windowMs);
    starts.push(start);
    if (start > now) await new Promise((resolve) => setTimeout(resolve, start - now));
  };
}

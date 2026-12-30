export interface DiffSegment {
  type: 'same' | 'removed' | 'added';
  text: string;
}

/** Word-by-word difference, by longest common subsequence. Neighbouring words of one type are joined. */
export function diffWords(before: string, after: string): DiffSegment[] {
  const oldWords = before.split(/(\s+)/);
  const newWords = after.split(/(\s+)/);

  // common[i][j]: length of the longest common run of oldWords[i…] and newWords[j…].
  const common = Array.from({ length: oldWords.length + 1 }, () =>
    new Array<number>(newWords.length + 1).fill(0),
  );
  const at = (i: number, j: number) => common[i]?.[j] ?? 0;
  for (let i = oldWords.length - 1; i >= 0; i--) {
    for (let j = newWords.length - 1; j >= 0; j--) {
      common[i]![j] =
        oldWords[i] === newWords[j] ? at(i + 1, j + 1) + 1 : Math.max(at(i + 1, j), at(i, j + 1));
    }
  }

  const segments: DiffSegment[] = [];
  const push = (type: DiffSegment['type'], text: string) => {
    const last = segments.at(-1);
    if (last?.type === type) last.text += text;
    else segments.push({ type, text });
  };

  let i = 0;
  let j = 0;
  while (i < oldWords.length || j < newWords.length) {
    if (i < oldWords.length && j < newWords.length && oldWords[i] === newWords[j]) {
      push('same', oldWords[i]!);
      i++;
      j++;
    } else if (j >= newWords.length || (i < oldWords.length && at(i + 1, j) >= at(i, j + 1))) {
      push('removed', oldWords[i++]!);
    } else {
      push('added', newWords[j++]!);
    }
  }
  return segments;
}

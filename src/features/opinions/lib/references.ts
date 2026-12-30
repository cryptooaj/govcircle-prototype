import type { ReferenceOptions } from '../types';

/**
 * Comments can point to things: `\u $ada` is a person, `\u $ada 12` their comment 12,
 * `\c 2.3` a version of the constitution and `\a 4` an amendment of the opinion.
 */
export type CommentSegment =
  | { type: 'text'; text: string }
  | { type: 'person'; name: string; commentId?: string }
  | { type: 'version'; version: string }
  | { type: 'amendment'; number: string };

const REFERENCE =
  /\\u\s+(?<name>[^\s,.:;!?]+)(?:\s+(?<commentId>\d+))?|\\c\s+(?<version>\d+(?:\.\d+)?)|\\a\s+(?<number>\d+)/g;

export function parseComment(text: string): CommentSegment[] {
  const segments: CommentSegment[] = [];
  let position = 0;
  const addText = (end: number) => {
    if (end > position) segments.push({ type: 'text', text: text.slice(position, end) });
  };
  for (const match of text.matchAll(REFERENCE)) {
    const { name, commentId, version, number } = match.groups!;
    addText(match.index);
    if (name) segments.push({ type: 'person', name, commentId });
    else if (version) segments.push({ type: 'version', version });
    else segments.push({ type: 'amendment', number: number! });
    position = match.index + match[0].length;
  }
  addText(text.length);
  return segments;
}

export interface Suggestion {
  label: string;
  detail?: string;
  /** What is written into the comment. */
  value: string;
}

/** An unfinished reference right before the cursor. */
const UNFINISHED_REFERENCE = /(?<=^|\s)\\(?<kind>[uca])\s*(?<query>\S*)$/;

const MAX_SUGGESTIONS = 3;

/** Ways to finish the reference before the cursor. Empty when there is none, or when it is complete. */
export function suggestReferences(
  textBeforeCursor: string,
  { people, versions }: ReferenceOptions,
  amendmentCount: number,
): Suggestion[] {
  const match = UNFINISHED_REFERENCE.exec(textBeforeCursor);
  if (!match) return [];
  const query = match.groups!.query!.toLowerCase();

  const candidates: Record<string, () => Suggestion[]> = {
    // A handle has no spaces, and no two people share one.
    u: () =>
      people
        .filter(({ username, handle }) =>
          [username, handle, handle.slice(1)].some((name) => name.toLowerCase().startsWith(query)),
        )
        .map(({ username, handle }) => ({ label: username, detail: handle, value: `\\u ${handle}` })),
    c: () =>
      versions
        .filter(({ version }) => String(version).startsWith(query))
        .map(({ version, label }) => ({ label: `v${version}`, detail: label, value: `\\c ${version}` })),
    a: () =>
      Array.from({ length: amendmentCount }, (_, index) => String(index + 1))
        .filter((number) => number.startsWith(query))
        .map((number) => ({ label: `Amendment ${number}`, value: `\\a ${number}` })),
  };
  const suggestions = candidates[match.groups!.kind!]!().slice(0, MAX_SUGGESTIONS);
  const typed = `\\${match.groups!.kind} ${query}`;
  return suggestions.some(({ value }) => value.toLowerCase() === typed) ? [] : suggestions;
}

/** Puts a suggestion in place of the unfinished reference. */
export const completeReference = (textBeforeCursor: string, { value }: Suggestion) =>
  // A function, because `$` has a meaning in replacement text.
  textBeforeCursor.replace(UNFINISHED_REFERENCE, () => `${value} `);

'use client';

import { type KeyboardEvent, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';

import { completeReference, suggestReferences, type Suggestion } from '../lib/references';
import type { ReferenceOptions } from '../types';

const MAX_LENGTH = 2_000;

interface CommentEditorProps {
  label: string;
  references: ReferenceOptions;
  amendmentCount: number;
  onSubmit: (text: string) => void;
  onCancel?: () => void;
}

export function CommentEditor({ label, references, amendmentCount, onSubmit, onCancel }: CommentEditorProps) {
  const [text, setText] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const textarea = useRef<HTMLTextAreaElement>(null);

  const applySuggestion = (suggestion: Suggestion) => {
    const field = textarea.current;
    if (!field) return;
    const before = completeReference(text.slice(0, field.selectionStart), suggestion);
    const next = before + text.slice(field.selectionStart);
    // Set directly as well, so that the cursor can be placed at once.
    field.value = next;
    field.setSelectionRange(before.length, before.length);
    field.focus();
    setText(next);
    setSuggestions([]);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const [first] = suggestions;
    if (!first) return;
    if (event.key === 'Tab' || event.key === 'Enter') {
      event.preventDefault();
      applySuggestion(first);
    } else if (event.key === 'Escape') {
      setSuggestions([]);
    }
  };

  const submit = () => {
    onSubmit(text.trim());
    setText('');
    setSuggestions([]);
  };

  return (
    <div>
      <div className="overflow-hidden rounded-xl border border-border bg-surface-muted transition-colors focus-within:border-primary">
        <textarea
          ref={textarea}
          value={text}
          maxLength={MAX_LENGTH}
          onChange={({ target }) => {
            setText(target.value);
            const beforeCursor = target.value.slice(0, target.selectionStart);
            setSuggestions(suggestReferences(beforeCursor, references, amendmentCount));
          }}
          onKeyDown={handleKeyDown}
          placeholder={label}
          aria-label={label}
          className="block h-24 w-full resize-none bg-transparent p-4 text-base outline-none placeholder:text-muted"
        />
        <div className="flex items-center justify-between gap-3 border-t border-border bg-surface p-2">
          <p className="hidden pl-2 text-[13px] text-muted sm:block">
            {'Type \\u for a person, \\c for a version, \\a for an amendment'}
          </p>
          <div className="ml-auto flex items-center gap-2">
            {onCancel && (
              <Button variant="ghost" onClick={onCancel}>
                Cancel
              </Button>
            )}
            <Button onClick={submit} disabled={!text.trim()}>
              Comment
            </Button>
          </div>
        </div>
      </div>

      {suggestions.length > 0 && (
        <ul
          aria-label="Suggestions"
          className="mt-2 w-full max-w-sm divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface"
        >
          {suggestions.map((suggestion) => (
            <li key={suggestion.value}>
              <button
                type="button"
                onClick={() => applySuggestion(suggestion)}
                className="flex min-h-11 w-full items-baseline gap-3 px-3 py-2 text-left hover:bg-hover"
              >
                <span className="font-semibold">{suggestion.label}</span>
                <span className="truncate text-sm text-muted">{suggestion.detail}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

import React from 'react';
import { versionHistoryData } from '../../data/versionHistory';

interface RichTextRendererProps {
  text: string;
  onNavigate?: (view: string, id: string) => void;
}

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });

const Reference: React.FC<{ onClick?: () => void; children: React.ReactNode }> = ({ onClick, children }) =>
  onClick ? (
    <button type="button" onClick={onClick} className="font-semibold text-primary hover:underline">
      {children}
    </button>
  ) : (
    <span className="font-semibold text-primary">{children}</span>
  );

/** Turns `\u name [comment]`, `\c version` and `\a number` into references. */
export const RichTextRenderer: React.FC<RichTextRendererProps> = ({ text, onNavigate }) => (
  <span className="whitespace-pre-wrap">
    {text.split(/(\\u\s+[^\s]+(?:\s+\d+)?|\\c\s+[^\s]+|\\a\s+\d+)/g).map((part, i) => {
      const value = part.slice(2).trim();
      if (part.startsWith('\\u')) {
        const commentId = value.match(/\s(\d+)$/)?.[1];
        return (
          <Reference key={i} onClick={commentId ? () => scrollTo(`comment-${commentId}`) : undefined}>
            {value}
          </Reference>
        );
      }
      if (part.startsWith('\\c')) {
        // Punctuation can follow the number: "\c 2.3."
        const version = versionHistoryData.find((v) => v.meta.version === parseFloat(value));
        return (
          <Reference key={i} onClick={version && (() => onNavigate?.('version-detail', version.id))}>
            Constitution {value}
          </Reference>
        );
      }
      if (part.startsWith('\\a')) {
        return (
          <Reference key={i} onClick={() => scrollTo(`amendment-${value}`)}>
            Amendment {value}
          </Reference>
        );
      }
      return part;
    })}
  </span>
);

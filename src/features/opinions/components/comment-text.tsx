import Link from 'next/link';

import { communityRoutes } from '@/config/routes';
import { amendmentAnchor } from '@/features/amendments/lib/amendment-anchor';

import { commentAnchor } from '../lib/comment-anchor';
import { parseComment } from '../lib/references';
import type { ReferenceOptions } from '../types';

const REFERENCE_STYLE = 'font-semibold text-primary';
const LINK_STYLE = `${REFERENCE_STYLE} hover:underline`;

/** A comment with its references turned into links. */
export function CommentText({ text, versions }: { text: string; versions: ReferenceOptions['versions'] }) {
  return (
    <p className="leading-relaxed break-words whitespace-pre-wrap">
      {parseComment(text).map((segment, index) => {
        switch (segment.type) {
          case 'text':
            return segment.text;
          case 'person':
            return segment.commentId ? (
              <a key={index} href={`#${commentAnchor(segment.commentId)}`} className={LINK_STYLE}>
                {segment.name}
              </a>
            ) : (
              <span key={index} className={REFERENCE_STYLE}>
                {segment.name}
              </span>
            );
          case 'amendment':
            return (
              <a key={index} href={`#${amendmentAnchor(segment.number)}`} className={LINK_STYLE}>
                Amendment {segment.number}
              </a>
            );
          case 'version': {
            const version = versions.find((option) => option.version === Number(segment.version));
            return version ? (
              <Link
                key={index}
                href={communityRoutes(version.communityId).version(version.version)}
                className={LINK_STYLE}
              >
                Constitution {version.version}
              </Link>
            ) : (
              <span key={index} className={REFERENCE_STYLE}>
                Constitution {segment.version}
              </span>
            );
          }
        }
      })}
    </p>
  );
}

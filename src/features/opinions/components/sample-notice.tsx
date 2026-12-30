import { Notice } from '@/components/ui/notice';

/** Sample opinions carry real community names, so say plainly that the words are not theirs. */
export function SampleNotice() {
  return (
    <Notice tone="neutral">
      <strong>Sample content.</strong> The opinions, comments, votes and events here were written for this
      prototype. They are not statements by the people shown.
    </Notice>
  );
}

import { Notice } from '@/components/ui/notice';

/** Says plainly that nobody holds these opinions. */
export function SampleNotice() {
  return (
    <Notice tone="neutral">
      <strong>Sample content.</strong> The people, opinions, comments, votes and events here are made up for
      this prototype. The photos are placeholders.
    </Notice>
  );
}

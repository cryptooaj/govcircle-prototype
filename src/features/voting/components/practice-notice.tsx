import { Notice } from '@/components/ui/notice';

export function PracticeNotice() {
  return (
    <Notice tone="neutral">
      <strong>Practice.</strong> These proposals are on Cardano&apos;s test network, preprod. Votes and ADA
      there have no value, and anyone can write a proposal.
    </Notice>
  );
}

import { ShownIn } from '@/features/view-mode/components/shown-in';
import { epochStart } from '@/lib/cardano/epochs';
import { formatDate } from '@/lib/dates';

/** When a version took effect: a date, and in the professional view the epoch too. */
export function EnactmentDate({ epoch }: { epoch: number }) {
  const date = formatDate(epochStart(epoch));
  return (
    <>
      <ShownIn mode="general">{date}</ShownIn>
      <ShownIn mode="professional">
        epoch {epoch} ({date})
      </ShownIn>
    </>
  );
}

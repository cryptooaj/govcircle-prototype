import { ButtonLink } from '@/components/ui/button';
import { CircleMark } from '@/components/ui/circle-mark';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <CircleMark className="mx-auto mb-6 size-32 text-primary" />
      <h1 className="text-3xl font-extrabold tracking-tight">This page does not exist</h1>
      <p className="mt-3 mb-6 text-muted">The address may be mistyped, or the page has moved.</p>
      <ButtonLink href="/">See all constitutions</ButtonLink>
    </div>
  );
}

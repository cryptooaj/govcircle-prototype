import { PLANNED_AREAS } from '@/config/navigation';

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-[15px] text-muted sm:flex-row sm:justify-between lg:px-8">
        <p>
          GovCircle is a prototype. Proposals and actors come from Cardano. Opinions, events and past votes
          are sample content.
        </p>
        <p>Planned: {PLANNED_AREAS.join(', ')}</p>
      </div>
    </footer>
  );
}

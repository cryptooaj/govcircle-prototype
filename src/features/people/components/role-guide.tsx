import { ROLE_NAMES } from '../lib/role-names';

/** Explains who is who in Cardano governance, for people who are new to it. */
export function RoleGuide() {
  return (
    <section>
      <h2 className="mb-4 text-2xl font-extrabold tracking-tight sm:text-3xl">Who decides?</h2>
      <dl className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-3">
        {Object.entries(ROLE_NAMES).map(([type, { full, explanation }]) => (
          <div key={type} className="rounded-xl border border-border bg-surface p-5">
            <dt className="text-lg font-bold">{full}</dt>
            <dd className="mt-1 text-muted">
              {explanation} Often written as {type}.
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

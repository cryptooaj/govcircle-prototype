import { CircleMark } from '@/components/ui/circle-mark';
import { CommunityDirectory } from '@/features/communities/components/community-directory';
import { getCommunities } from '@/features/communities/server/community-repository';

export default async function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden bg-brand text-white">
        <CircleMark
          isRippling
          className="pointer-events-none absolute top-1/2 -right-[38%] w-[95%] -translate-y-1/2 text-brand-soft opacity-60 sm:-right-[12%] sm:w-[58%] sm:opacity-100 lg:right-[4%] lg:w-[min(34%,26rem)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:py-20 lg:px-8">
          <h1 className="max-w-[16ch] text-4xl leading-[1.05] font-extrabold tracking-tight sm:text-6xl">
            The rules you live by, in one place
          </h1>
          <p className="mt-5 max-w-[46ch] text-lg text-white/90 sm:text-xl">
            Read a constitution, see how it changed, and argue for what should change next.
          </p>
        </div>
      </section>
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 lg:px-8">
        <CommunityDirectory communities={await getCommunities()} />
        <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <h2 className="text-xl font-bold">Does your community have a constitution?</h2>
          <p className="mt-2 max-w-[65ch] text-muted">
            GovCircle starts with Cardano. Other blockchains and DAOs with a constitution will be able to
            join. Applications are not open yet.
          </p>
        </section>
      </div>
    </>
  );
}

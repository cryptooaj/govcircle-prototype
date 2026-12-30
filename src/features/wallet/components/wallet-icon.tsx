import { Wallet } from 'lucide-react';

/** Wallet icons are data URIs, checked in `lib/cip30.ts`. They need no resizing. */
export function WalletIcon({ icon }: { icon?: string }) {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-muted text-primary">
      {icon ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={icon} alt="" className="size-[72%] object-contain" />
      ) : (
        <Wallet size={18} />
      )}
    </span>
  );
}

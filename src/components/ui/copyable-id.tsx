'use client';

import { Check, Copy } from 'lucide-react';

import { useCopy } from '@/lib/use-copy';

import { IconButton } from './button';

/** An address, hash or other id in full, with a button that copies it. */
export function CopyableId({ label, value }: { label: string; value: string }) {
  const { isCopied, copy } = useCopy(value);
  return (
    <div className="flex items-center justify-between gap-2 border-t border-border py-2 first:border-0">
      <div className="min-w-0">
        <p className="text-sm text-muted">{label}</p>
        <p className="font-mono text-[13px] leading-relaxed break-all">{value}</p>
      </div>
      <IconButton
        label={isCopied ? 'Copied' : `Copy ${label}`}
        icon={isCopied ? <Check size={18} className="pop-in text-success" /> : <Copy size={18} />}
        onClick={copy}
      />
    </div>
  );
}

import { Check, Copy } from 'lucide-react';

import { IconButton } from '@/components/ui/button';
import { shorten } from '@/lib/cardano/format';
import { useCopy } from '@/lib/use-copy';

export function CopyableId({ label, value }: { label: string; value: string }) {
  const { isCopied, copy } = useCopy(value);
  return (
    <div className="flex items-center justify-between gap-3 border-t border-border py-2 first:border-0">
      <div className="min-w-0">
        <p className="text-sm text-muted">{label}</p>
        <p className="truncate font-semibold" title={value}>
          {shorten(value, 16, 8)}
        </p>
      </div>
      <IconButton
        label={isCopied ? 'Copied' : `Copy ${label}`}
        icon={isCopied ? <Check size={18} className="text-success" /> : <Copy size={18} />}
        onClick={copy}
      />
    </div>
  );
}

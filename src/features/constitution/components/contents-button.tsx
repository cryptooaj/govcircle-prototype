'use client';

import { List } from 'lucide-react';
import { type ComponentProps, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogBody } from '@/components/ui/dialog';

import { TableOfContents } from './table-of-contents';

/** The contents on small screens: a button that stays in view while reading. */
export function ContentsButton({ parts }: Pick<ComponentProps<typeof TableOfContents>, 'parts'>) {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  return (
    <>
      <div className="pointer-events-none sticky bottom-4 z-30 mt-8 flex justify-center lg:hidden">
        <Button
          onClick={() => setIsOpen(true)}
          icon={<List size={19} />}
          className="pointer-events-auto !rounded-full !px-6 shadow-lg"
        >
          Contents
        </Button>
      </div>
      {isOpen && (
        <Dialog title="Contents" layout="small" onClose={close}>
          <DialogBody>
            <TableOfContents parts={parts} onNavigate={close} />
          </DialogBody>
        </Dialog>
      )}
    </>
  );
}

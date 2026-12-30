'use client';

import { SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogBody } from '@/components/ui/dialog';

import { ViewModeOptions } from './view-mode-options';
import { useViewMode } from './view-mode-provider';

const NAMES = { general: 'General', professional: 'Professional' };

/** In the header: shows the current view and lets the visitor change it. */
export function ViewModeButton() {
  const { viewMode } = useViewMode();
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  return (
    <>
      <Button
        variant="ghost"
        aria-label={`View: ${NAMES[viewMode]}. Change`}
        onClick={() => setIsOpen(true)}
        icon={<SlidersHorizontal size={19} />}
        className="max-md:!w-11 max-md:!px-0"
      >
        <span className="hidden md:inline">{NAMES[viewMode]}</span>
      </Button>
      {isOpen && (
        <Dialog
          title="How much detail?"
          description="You can change this at any time."
          layout="small"
          onClose={close}
        >
          <DialogBody>
            <ViewModeOptions onChoose={close} />
          </DialogBody>
        </Dialog>
      )}
    </>
  );
}

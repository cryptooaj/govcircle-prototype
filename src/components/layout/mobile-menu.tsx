'use client';

import { Menu } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { IconButton } from '@/components/ui/button';
import { Dialog, DialogBody } from '@/components/ui/dialog';
import { NAVIGATION, PLANNED_AREAS } from '@/config/navigation';

import { ThemeToggle } from './theme-toggle';
import { useActiveNavigation } from './use-active-navigation';

/** The menu button and its drawer on small screens. */
export function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const isActive = useActiveNavigation();
  const close = () => setIsOpen(false);

  return (
    <div className="-ml-2 lg:hidden">
      <IconButton label="Open menu" icon={<Menu size={22} />} onClick={() => setIsOpen(true)} />
      {isOpen && (
        <Dialog title="GovCircle" layout="drawer" onClose={close}>
          <DialogBody>
            <nav aria-label="Main" className="-mx-3">
              {NAVIGATION.map(({ label, href }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={close}
                  aria-current={isActive(href) ? 'page' : undefined}
                  className="flex min-h-12 items-center rounded-lg px-3 text-lg font-semibold hover:bg-hover aria-[current]:bg-primary/10 aria-[current]:text-primary"
                >
                  {label}
                </Link>
              ))}
            </nav>
            <div className="mt-6 flex items-center justify-between border-t border-border pt-4 font-semibold sm:hidden">
              Light or dark
              <ThemeToggle />
            </div>
            <div className="mt-6 border-t border-border pt-4 text-[15px] text-muted">
              <p className="mb-1 font-semibold">Planned</p>
              <p>{PLANNED_AREAS.join(', ')}</p>
            </div>
          </DialogBody>
        </Dialog>
      )}
    </div>
  );
}

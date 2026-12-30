import React from 'react';
import { X } from 'lucide-react';
import { Button } from '../Button/Button';
import { useDialog } from '../Modals/useDialog';
import { NAV_ITEMS, Navigate, PLANNED_AREAS, ViewState } from '../Navbar/navigation';

interface DrawerProps {
  view: ViewState;
  isOpen: boolean;
  onClose: () => void;
  onNavigate: Navigate;
}

/** Main navigation on small screens. */
export const Drawer: React.FC<DrawerProps> = ({ view, isOpen, onClose, onNavigate }) => {
  const dialog = useDialog(isOpen, onClose);
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-black/60 animate-in fade-in duration-200" onClick={onClose} />
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        tabIndex={-1}
        className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col overflow-y-auto border-r border-border bg-surface-primary p-4 outline-none animate-in slide-in-from-left duration-200"
      >
        <div className="mb-2 flex items-center justify-between">
          <span className="pl-3 text-xl font-extrabold tracking-tight text-accent">GovCircle</span>
          <Button variant="ghost" iconOnly aria-label="Close menu" onClick={onClose}>
            <X size={20} />
          </Button>
        </div>
        <nav aria-label="Main">
          {NAV_ITEMS.map((item) => {
            const isActive = item.includes.includes(view);
            return (
              <button
                key={item.view}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(item.view)}
                className={`flex min-h-12 w-full items-center rounded-lg px-3 text-left text-lg font-semibold ${
                  isActive ? 'bg-primary/10 text-primary' : 'text-textPrimary hover:bg-hover'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="mt-6 border-t border-border px-3 pt-4 text-[15px] text-textSecondary">
          <p className="mb-1 font-semibold">Planned</p>
          <p>{PLANNED_AREAS.join(', ')}</p>
        </div>
      </div>
    </div>
  );
};

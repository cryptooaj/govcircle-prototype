import React from 'react';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  action?: () => void;
}

/** The last item is the current page. */
export const Breadcrumbs: React.FC<{ items: BreadcrumbItem[] }> = ({ items }) => (
  <nav aria-label="Breadcrumb" className="mx-auto max-w-7xl px-4 pt-5 lg:px-8">
    <ol className="flex min-w-0 items-center gap-1.5 text-[15px]">
      {items.map((item, index) => (
        <li key={item.label} className={`flex items-center gap-1.5 ${index === items.length - 1 ? 'min-w-0' : 'shrink-0'}`}>
          {index > 0 && <ChevronRight size={15} className="shrink-0 text-textSecondary" aria-hidden="true" />}
          {item.action ? (
            <button type="button" onClick={item.action} className="py-1 font-semibold text-primary hover:underline">
              {item.label}
            </button>
          ) : (
            <span aria-current="page" className="truncate text-textSecondary">
              {item.label}
            </span>
          )}
        </li>
      ))}
    </ol>
  </nav>
);

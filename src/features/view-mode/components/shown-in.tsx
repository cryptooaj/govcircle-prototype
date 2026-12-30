'use client';

import type { ReactNode } from 'react';

import type { ViewMode } from '../types';

import { useViewMode } from './view-mode-provider';

/** Shows its content in one view only. Works around server components too. */
export function ShownIn({ mode, children }: { mode: ViewMode; children: ReactNode }) {
  return useViewMode().viewMode === mode ? children : null;
}

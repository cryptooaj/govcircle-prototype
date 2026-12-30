'use client';

import { createContext, type ReactNode, useContext, useMemo, useState } from 'react';

import { serializeViewMode } from '../lib/view-mode-cookie';
import type { ViewMode } from '../types';

interface ViewModeContextValue {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
}

const ViewModeContext = createContext<ViewModeContextValue | null>(null);

export function useViewMode(): ViewModeContextValue {
  const context = useContext(ViewModeContext);
  if (!context) throw new Error('useViewMode must be used inside a ViewModeProvider');
  return context;
}

export function ViewModeProvider({ initial, children }: { initial: ViewMode; children: ReactNode }) {
  const [viewMode, setMode] = useState(initial);
  const value = useMemo(
    () => ({
      viewMode,
      setViewMode: (mode: ViewMode) => {
        document.cookie = serializeViewMode(mode, location.protocol === 'https:');
        setMode(mode);
      },
    }),
    [viewMode],
  );
  return <ViewModeContext value={value}>{children}</ViewModeContext>;
}

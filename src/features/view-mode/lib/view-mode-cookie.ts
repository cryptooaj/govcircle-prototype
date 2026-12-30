import { VIEW_MODES, type ViewMode } from '../types';

/** A cookie and not localStorage, so that the server renders the right view at once. */
export const VIEW_MODE_COOKIE = 'view-mode';

const ONE_YEAR_SECONDS = 31_536_000;

/** Anything unknown means the general view. */
export const parseViewMode = (value: string | undefined): ViewMode =>
  VIEW_MODES.find((mode) => mode === value) ?? 'general';

export const serializeViewMode = (mode: ViewMode, isSecure: boolean) =>
  `${VIEW_MODE_COOKIE}=${mode}; Path=/; Max-Age=${ONE_YEAR_SECONDS}; SameSite=Lax${isSecure ? '; Secure' : ''}`;

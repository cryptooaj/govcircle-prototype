import 'server-only';

import { cookies } from 'next/headers';

import { parseViewMode, VIEW_MODE_COOKIE } from '../lib/view-mode-cookie';
import type { ViewMode } from '../types';

export const getViewMode = async (): Promise<ViewMode> =>
  parseViewMode((await cookies()).get(VIEW_MODE_COOKIE)?.value);

'use client';

import { Moon, Sun } from 'lucide-react';

import { IconButton } from '@/components/ui/button';
import { browserStorage } from '@/lib/browser-storage';

import { THEME_STORAGE_KEY } from './theme-storage-key';

/** The theme lives on the `<html>` element only. CSS shows the matching icon. */
export function ThemeToggle() {
  const toggle = () => {
    const isDark = document.documentElement.classList.toggle('dark');
    browserStorage.set(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
  };
  return (
    <IconButton
      label="Switch between light and dark theme"
      onClick={toggle}
      icon={
        <>
          <Sun size={20} className="pop-in hidden dark:block" />
          <Moon size={20} className="pop-in dark:hidden" />
        </>
      }
    />
  );
}

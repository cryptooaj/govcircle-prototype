import React from 'react';
import { Menu, Moon, Sun, Wallet } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useUser } from '../../contexts/UserContext';
import { CircleMark } from '../Brand/CircleMark';
import { Button } from '../Button/Button';
import { WalletIcon } from '../Modals/WalletModal';
import { NAV_ITEMS, Navigate, ViewState } from './navigation';

interface NavbarProps {
  view: ViewState;
  onNavigate: Navigate;
  onMenuClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ view, onNavigate, onMenuClick }) => {
  const { theme, toggleTheme } = useTheme();
  const { user, account, setWalletModalOpen } = useUser();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface-primary">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 lg:px-8">
        <Button variant="ghost" iconOnly aria-label="Open menu" onClick={onMenuClick} className="-ml-2 lg:hidden">
          <Menu size={22} />
        </Button>

        <button type="button" onClick={() => onNavigate('overview')} className="flex items-center gap-2 rounded-lg pr-2">
          <CircleMark className="size-9 text-primary" />
          <span className="text-xl font-extrabold tracking-tight text-accent max-[380px]:sr-only">GovCircle</span>
        </button>

        <nav aria-label="Main" className="ml-4 hidden h-full gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = item.includes.includes(view);
            return (
              <button
                key={item.view}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(item.view)}
                className={`border-b-2 px-3 pt-0.5 font-semibold transition-colors ${
                  isActive ? 'border-primary text-primary' : 'border-transparent text-textSecondary hover:text-textPrimary'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <Button
            variant="ghost"
            iconOnly
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Use light theme' : 'Use dark theme'}
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </Button>

          {user && account ? (
            <button
              type="button"
              onClick={() => onNavigate('wallet')}
              aria-label={`Open wallet page for ${user.username}`}
              className="flex min-h-11 items-center gap-2 rounded-lg border border-border px-2 text-left transition-colors hover:border-primary sm:pr-3"
            >
              <WalletIcon icon={account.walletIcon} size={30} />
              <span className="hidden max-w-36 leading-tight sm:block">
                <span className="block truncate text-sm font-semibold">{user.username}</span>
                <span className="block truncate text-[13px] text-textSecondary">{user.handle}</span>
              </span>
            </button>
          ) : (
            <Button onClick={() => setWalletModalOpen(true)} iconLeft={<Wallet size={18} />}>
              Connect<span className="-ml-1 hidden sm:inline">wallet</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};

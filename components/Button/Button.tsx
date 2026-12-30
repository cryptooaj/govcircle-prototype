import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  /** Square button for a lone icon. Needs an aria-label. */
  iconOnly?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
}

const VARIANTS = {
  primary: 'bg-primary text-onPrimary hover:bg-primary/90',
  secondary: 'bg-surface-primary text-textPrimary border border-border hover:border-primary hover:text-primary',
  ghost: 'text-textSecondary hover:text-textPrimary hover:bg-hover',
};

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  iconOnly = false,
  className = '',
  iconLeft,
  iconRight,
  ...props
}) => (
  <button
    type="button"
    className={`inline-flex items-center justify-center gap-2 rounded-lg text-[15px] font-semibold whitespace-nowrap transition-colors
      disabled:opacity-50 disabled:cursor-not-allowed min-h-11 ${iconOnly ? 'w-11 shrink-0' : 'px-4 py-2'}
      ${VARIANTS[variant]} ${className}`}
    {...props}
  >
    {iconLeft}
    {children}
    {iconRight}
  </button>
);

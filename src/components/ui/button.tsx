import type { Route } from 'next';
import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';

const VARIANTS = {
  primary: 'bg-primary text-on-primary hover:bg-primary/90',
  secondary: 'border border-border bg-surface text-foreground hover:border-primary hover:text-primary',
  ghost: 'text-muted hover:bg-hover hover:text-foreground',
};

interface ButtonStyle {
  variant?: keyof typeof VARIANTS;
  icon?: ReactNode;
  className?: string;
}

const buttonClasses = (variant: keyof typeof VARIANTS, shape: string, className: string) =>
  `inline-flex min-h-11 items-center justify-center gap-2 rounded-lg text-[15px] font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${shape} ${VARIANTS[variant]} ${className}`;

export function Button({
  variant = 'primary',
  icon,
  className = '',
  children,
  ...props
}: ButtonStyle & ComponentProps<'button'>) {
  return (
    <button type="button" className={buttonClasses(variant, 'px-4 py-2', className)} {...props}>
      {icon}
      {children}
    </button>
  );
}

/** A square button that holds only an icon. The label is read aloud. */
export function IconButton({
  variant = 'ghost',
  icon,
  label,
  className = '',
  ...props
}: ButtonStyle & { label: string } & Omit<ComponentProps<'button'>, 'children'>) {
  return (
    <button
      type="button"
      aria-label={label}
      className={buttonClasses(variant, 'w-11 shrink-0', className)}
      {...props}
    >
      {icon}
    </button>
  );
}

/** Looks like a button and goes to another page. */
export function ButtonLink({
  variant = 'primary',
  icon,
  className = '',
  href,
  children,
}: ButtonStyle & { href: Route; children: ReactNode }) {
  return (
    <Link href={href} className={buttonClasses(variant, 'px-4 py-2', className)}>
      {icon}
      {children}
    </Link>
  );
}

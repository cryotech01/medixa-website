import clsx from 'clsx';
import Link from 'next/link';
import type { ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'inverse' | 'outline-inverse';
type Size = 'md' | 'sm';

const sizes: Record<Size, string> = {
  md: 'min-h-12 px-5 py-3 text-base',
  sm: 'min-h-11 px-4 py-2 text-[0.9375rem]',
};

const variants: Record<Variant, string> = {
  primary: 'bg-primary text-white hover:bg-primary-hover',
  secondary: 'border border-control-border bg-surface text-ink hover:border-primary hover:text-primary',
  /** On a dark band. */
  inverse: 'bg-white text-ink hover:bg-surface-alt',
  'outline-inverse': 'border border-white/70 text-white hover:bg-white/10',
};

/**
 * A link styled as a button: at least 44 px high (touch target, design §9). Internal paths use next/link; `mailto:`
 * and other addresses use a plain anchor.
 */
export function ButtonLink({
  href,
  children,
  variant = 'primary',
  size = 'md',
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
}) {
  const classes = clsx(
    'group inline-flex items-center justify-center gap-2 rounded-md font-semibold',
    sizes[size],
    'transition-colors duration-(--duration-fast) ease-(--ease-standard)',
    variants[variant],
    className,
  );
  if (href.startsWith('/')) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={classes}>
      {children}
    </a>
  );
}

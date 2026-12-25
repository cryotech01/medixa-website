import clsx from 'clsx';
import type { ComponentProps } from 'react';

const variants = {
  primary: 'bg-primary text-white hover:bg-primary-hover',
  secondary: 'border border-control-border bg-surface text-ink hover:border-primary hover:text-primary',
};

/**
 * While `pending`, the button keeps its place and keyboard focus but does nothing. Not the `disabled` attribute: that
 * would drop the focus and hide the button from screen readers in the middle of an action.
 */
export function Button({
  variant = 'primary',
  pending = false,
  pendingLabel,
  type = 'button',
  className,
  onClick,
  children,
  ...rest
}: ComponentProps<'button'> & { variant?: keyof typeof variants; pending?: boolean; pendingLabel?: string }) {
  return (
    <button
      type={type}
      aria-disabled={pending || undefined}
      onClick={(event) => {
        if (pending) event.preventDefault();
        else onClick?.(event);
      }}
      className={clsx(
        'inline-flex min-h-12 items-center justify-center rounded-md px-5 py-3 text-base font-semibold',
        'transition-colors duration-(--duration-fast) ease-(--ease-standard) aria-disabled:cursor-progress',
        variants[variant],
        className,
      )}
      {...rest}
    >
      {pending && pendingLabel ? pendingLabel : children}
    </button>
  );
}

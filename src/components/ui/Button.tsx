import { ArrowRight, CircleNotch } from '@phosphor-icons/react/dist/ssr';
import clsx from 'clsx';
import type { ComponentProps } from 'react';

const variants = {
  primary: 'bg-primary text-white hover:bg-primary-hover',
  danger: 'bg-danger text-white hover:bg-danger-hover',
  secondary: 'border border-control-border bg-surface text-ink hover:border-primary hover:text-primary',
};

/** The look of a button, also for a link that is the main action of a page. */
export function buttonClass(variant: keyof typeof variants = 'primary') {
  return clsx(
    'group inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-5 py-3 text-base font-semibold',
    'transition-colors duration-(--duration-fast) ease-(--ease-standard) aria-disabled:cursor-progress',
    variants[variant],
  );
}

/**
 * While `pending`, the button keeps its place and keyboard focus but does nothing. Not the `disabled` attribute: that
 * would drop the focus and hide the button from screen readers in the middle of an action.
 */
export function Button({
  variant = 'primary',
  pending = false,
  pendingLabel,
  arrow = false,
  type = 'button',
  className,
  onClick,
  children,
  ...rest
}: ComponentProps<'button'> & {
  variant?: keyof typeof variants;
  pending?: boolean;
  pendingLabel?: string;
  arrow?: boolean;
}) {
  return (
    <button
      type={type}
      aria-disabled={pending || undefined}
      onClick={(event) => {
        if (pending) event.preventDefault();
        else onClick?.(event);
      }}
      className={clsx(buttonClass(variant), className)}
      {...rest}
    >
      {pending ? <CircleNotch aria-hidden="true" size={20} weight="bold" className="motion-safe:animate-spin" /> : null}
      {pending && pendingLabel ? pendingLabel : children}
      {arrow && !pending ? (
        <ArrowRight
          aria-hidden="true"
          size={18}
          weight="bold"
          className="transition-transform duration-(--duration-fast) group-hover:translate-x-0.5"
        />
      ) : null}
    </button>
  );
}

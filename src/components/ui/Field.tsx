'use client';

import clsx from 'clsx';
import { useId, useState, type ComponentProps } from 'react';

/** The look of a text box, shared with TextArea. */
export function textBoxClass(hasError: boolean) {
  return clsx(
    'block w-full rounded-md border bg-surface px-3.5 text-base text-ink',
    'transition-[border-color,box-shadow] duration-(--duration-fast)',
    'focus-visible:rounded-md focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-1',
    hasError ? 'border-danger' : 'border-control-border hover:border-ink',
  );
}

type InputProps = Omit<ComponentProps<'input'>, 'id' | 'className'>;

/** A labelled input. Its hint and its error are tied to it, so screen readers read them with the field (design §10). */
export function Field({
  label,
  hint,
  error,
  type = 'text',
  code = false,
  ...input
}: InputProps & {
  label: string;
  hint?: string;
  error?: string | undefined;
  /** Large, widely spaced characters. */
  code?: boolean;
}) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const isPassword = type === 'password';
  const describedBy = clsx(error && `${id}-error`, hint && `${id}-hint`);
  return (
    <div>
      <label htmlFor={id} className="block font-semibold">
        {label}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      ) : null}
      <div className="relative mt-2">
        <input
          id={id}
          type={isPassword && shown ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={clsx(
            textBoxClass(Boolean(error)),
            'min-h-12',
            code && 'text-center text-2xl font-semibold tracking-[0.3em]',
            isPassword && 'pr-20',
          )}
          {...input}
        />
        {isPassword ? (
          <button
            type="button"
            aria-pressed={shown}
            aria-label={`Show ${label.toLowerCase()}`}
            onClick={() => setShown(!shown)}
            className="absolute inset-y-0 right-0 min-w-16 rounded-md px-3 text-sm font-semibold text-primary hover:text-primary-hover"
          >
            {shown ? 'Hide' : 'Show'}
          </button>
        ) : null}
      </div>
      {error ? (
        <p id={`${id}-error`} className="message-in mt-2 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

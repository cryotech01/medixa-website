'use client';

import clsx from 'clsx';
import { useId, useState, type ComponentProps } from 'react';

type InputProps = Omit<ComponentProps<'input'>, 'id' | 'className'>;

/** A labelled input. Its hint and its error are tied to it, so screen readers read them with the field (design §10). */
export function Field({
  label,
  hint,
  error,
  type = 'text',
  ...input
}: InputProps & { label: string; hint?: string; error?: string | undefined }) {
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
            'block min-h-12 w-full rounded-md border bg-surface px-3.5 text-base text-ink',
            isPassword && 'pr-20',
            error ? 'border-danger' : 'border-control-border',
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
        <p id={`${id}-error`} className="mt-2 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

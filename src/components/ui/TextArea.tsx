import clsx from 'clsx';
import { useId, type ComponentProps } from 'react';

import { textBoxClass } from './Field';

/** Like Field, for longer text. */
export function TextArea({
  label,
  hint,
  error,
  ...input
}: Omit<ComponentProps<'textarea'>, 'id' | 'className'> & {
  label: string;
  hint?: string;
  error?: string | undefined;
}) {
  const id = useId();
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
      <textarea
        id={id}
        rows={4}
        aria-invalid={error ? true : undefined}
        aria-describedby={clsx(error && `${id}-error`, hint && `${id}-hint`) || undefined}
        className={clsx(textBoxClass(Boolean(error)), 'mt-2 py-3')}
        {...input}
      />
      {error ? (
        <p id={`${id}-error`} className="message-in mt-2 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

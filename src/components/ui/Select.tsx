import clsx from 'clsx';
import { useId, type ComponentProps } from 'react';

import { textBoxClass } from './Field';

/** Like Field, for one choice from a longer list. The device shows its own list. */
export function Select({
  label,
  error,
  options,
  ...select
}: Omit<ComponentProps<'select'>, 'id' | 'className' | 'children'> & {
  label: string;
  error?: string | undefined;
  options: readonly { value: string; label: string }[];
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block font-semibold">
        {label}
      </label>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={clsx(textBoxClass(Boolean(error)), 'mt-2 min-h-12')}
        {...select}
      >
        {options.map(({ value, label: text }) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
      {error ? (
        <p id={`${id}-error`} className="message-in mt-2 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

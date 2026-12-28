import { useId, type ComponentProps } from 'react';

/** A question with one answer. The other properties go to every radio button, as `register` of a form gives them. */
export function RadioGroup({
  legend,
  error,
  options,
  ...input
}: Omit<ComponentProps<'input'>, 'id' | 'className' | 'type' | 'value'> & {
  legend: string;
  error?: string | undefined;
  /** `checked` only when the parent keeps the answer itself. */
  options: readonly { value: string; label: string; hint?: string; checked?: boolean }[];
}) {
  const id = useId();
  return (
    <fieldset className="@container" aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="font-semibold">{legend}</legend>
      <div className="mt-2 grid gap-x-6 @md:grid-cols-2">
        {options.map(({ value, label, hint, checked }) => (
          <div key={value} className="py-1.5">
            <label className="flex min-h-11 items-center gap-3">
              <input
                type="radio"
                value={value}
                aria-describedby={hint ? `${id}-${value}` : undefined}
                className="size-6 shrink-0 accent-primary"
                {...(checked === undefined ? {} : { checked })}
                {...input}
              />
              <span className="min-w-0 break-words">{label}</span>
            </label>
            {hint ? (
              <p id={`${id}-${value}`} className="pl-9 text-sm text-muted">
                {hint}
              </p>
            ) : null}
          </div>
        ))}
      </div>
      {error ? (
        <p id={`${id}-error`} className="message-in mt-2 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

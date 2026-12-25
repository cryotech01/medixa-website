import { useId, type ReactNode } from 'react';

import { buttonClass } from './Button';

/** A button that opens the device's file chooser. */
export function FilePicker({
  accept,
  disabled = false,
  onPick,
  children,
}: {
  accept: string;
  disabled?: boolean;
  onPick: (file: File) => void;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <input
        id={id}
        type="file"
        accept={accept}
        className="peer sr-only"
        disabled={disabled}
        onChange={(event) => {
          const file = event.target.files?.[0];
          // So that choosing the same file again counts as a change.
          event.target.value = '';
          if (file) onPick(file);
        }}
      />
      <label
        htmlFor={id}
        className={`${buttonClass('secondary')} cursor-pointer peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-focus peer-disabled:cursor-progress`}
      >
        {children}
      </label>
    </div>
  );
}

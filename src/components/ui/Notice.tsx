import { CheckCircle, Info, WarningCircle } from '@phosphor-icons/react/dist/ssr';
import clsx from 'clsx';
import type { ReactNode } from 'react';

const kinds = {
  error: { icon: WarningCircle, colour: 'border-danger text-danger', role: 'alert' },
  success: { icon: CheckCircle, colour: 'border-success text-success', role: 'status' },
  info: { icon: Info, colour: 'border-primary text-primary', role: undefined },
} as const;

/** A message about the whole form or page. The icon and the words carry the meaning, never the colour alone. */
export function Notice({ kind, children }: { kind: keyof typeof kinds; children: ReactNode }) {
  const { icon: NoticeIcon, colour, role } = kinds[kind];
  return (
    <div role={role} className={clsx('message-in flex gap-3 rounded-md border border-l-4 bg-surface p-4', colour)}>
      <NoticeIcon aria-hidden="true" size={22} weight="bold" className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1 break-words text-ink">{children}</div>
    </div>
  );
}

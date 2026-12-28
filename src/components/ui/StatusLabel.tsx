import { CheckCircle, Clock, MinusCircle, WarningCircle } from '@phosphor-icons/react/dist/ssr';

const looks = {
  none: { icon: MinusCircle, colour: 'text-muted' },
  waiting: { icon: Clock, colour: 'text-primary' },
  good: { icon: CheckCircle, colour: 'text-success' },
  problem: { icon: WarningCircle, colour: 'text-danger' },
};

export type StatusLook = keyof typeof looks;

/** A status: icon, words and colour together, never the colour alone. */
export function StatusLabel({ look, children }: { look: StatusLook; children: string }) {
  const { icon: StatusIcon, colour } = looks[look];
  return (
    <span className={`inline-flex items-center gap-2 font-semibold ${colour}`}>
      <StatusIcon aria-hidden="true" size={20} weight="bold" />
      {children}
    </span>
  );
}

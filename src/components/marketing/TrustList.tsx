import { Check, X } from '@phosphor-icons/react/dist/ssr';

const does = [
  'Checks every engineer’s identity and qualifications before they can respond.',
  'Verifies each hospital and diagnostic centre before its first introduction.',
  'Introduces you to the engineer you chose on one short call.',
  'Keeps the written record of every job, question and outcome.',
];

const doesNot = [
  'Do the service work itself.',
  'Take or hold any payment between you.',
  'Show anyone’s phone number on the website.',
  'Publish ratings or price lists.',
];

/** What DOTMEDIXA does and does not do: the honest summary of the business rules (design §4.2 honesty rule). */
export function TrustList({ name }: { name: string }) {
  return (
    <div className="grid gap-5 md:grid-cols-2 md:gap-6" data-reveal-stagger>
      <div className="rounded-lg bg-surface p-6 sm:p-8">
        <h3 className="text-lg font-semibold text-ink">{name} does</h3>
        <ul className="mt-5 space-y-4">
          {does.map((line) => (
            <li key={line} className="flex gap-3">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                <Check aria-hidden="true" size={14} weight="bold" />
              </span>
              {line}
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-lg bg-surface p-6 sm:p-8">
        <h3 className="text-lg font-semibold text-ink">{name} does not</h3>
        <ul className="mt-5 space-y-4">
          {doesNot.map((line) => (
            <li key={line} className="flex gap-3">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-accent text-accent">
                <X aria-hidden="true" size={12} weight="bold" />
              </span>
              {line}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

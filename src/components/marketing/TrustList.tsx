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

/**
 * What DOTMEDIXA does and does not do, the honest summary of the business rules (design §4.2), for the charcoal trust
 * band. White text only on charcoal (design §7.1); the icons sit in filled circles so they keep their contrast.
 */
export function TrustList({ name }: { name: string }) {
  return (
    <div className="grid gap-5 md:grid-cols-2 md:gap-6" data-reveal-stagger>
      <div className="rounded-xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
        <h3 className="text-lg font-semibold text-white">{name} does</h3>
        <ul className="mt-6 space-y-5">
          {does.map((line) => (
            <li key={line} className="flex gap-4 text-white/90">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                <Check aria-hidden="true" size={14} weight="bold" />
              </span>
              {line}
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
        <h3 className="text-lg font-semibold text-white">{name} does not</h3>
        <ul className="mt-6 space-y-5">
          {doesNot.map((line) => (
            <li key={line} className="flex gap-4 text-white/90">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-white">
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

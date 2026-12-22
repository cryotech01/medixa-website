import { Check } from '@phosphor-icons/react/dist/ssr';

import type { Step } from '@/content/steps';

/**
 * The job flow as a numbered list (design §8 "step flow"). A grey rail joins the steps; with motion, a blue line
 * fills it as you scroll and the step in the middle of the screen is highlighted. Without motion it is a plain,
 * complete list.
 */
export function StepFlow({ steps, detailed = false }: { steps: readonly Step[]; detailed?: boolean }) {
  return (
    <div className="relative">
      <span aria-hidden="true" className="absolute inset-y-3 left-5 w-0.5 bg-divider sm:left-6" />
      <span
        aria-hidden="true"
        data-progress
        className="absolute inset-y-3 left-5 w-0.5 origin-top bg-primary sm:left-6"
        style={{ transform: 'scaleY(0)' }}
      />
      <ol className="relative space-y-8 sm:space-y-10">
        {steps.map((step, index) => (
          <li
            key={step.title}
            data-step
            className="group grid grid-cols-[2.5rem_minmax(0,1fr)] gap-5 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-8"
          >
            <span
              aria-hidden="true"
              className="flex size-10 items-center justify-center rounded-full border-2 border-primary bg-surface text-sm font-bold text-primary transition-colors duration-(--duration-base) group-data-[active=true]:bg-primary group-data-[active=true]:text-white sm:size-12 sm:text-base"
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            <div className="pt-1.5 sm:pt-2.5">
              <h3 className="text-lg font-semibold text-ink sm:text-xl">{step.title}</h3>
              <p className="mt-2 max-w-2xl text-muted">{step.summary}</p>
              {detailed ? (
                <ul className="mt-4 max-w-2xl space-y-2">
                  {step.detail.map((line) => (
                    <li key={line} className="flex gap-3">
                      <Check aria-hidden="true" size={20} weight="bold" className="mt-0.5 shrink-0 text-primary" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

import { Bell, CheckCircle, CurrencyInr, Phone, ShieldCheck } from '@phosphor-icons/react/dist/ssr';
import clsx from 'clsx';
import type { ReactNode } from 'react';

/**
 * The product screens beside the six steps (UI brief §3, section 4): one example screen per step, inside a phone
 * frame. The screen shown follows `data-active` on the surrounding [data-step-story] (set by ScrollMotion as you
 * scroll; screen 1 without JavaScript). Decorative and hidden from screen readers: the steps themselves carry the
 * content. Examples only: no real names, numbers or prices.
 */

// Tailwind needs whole class names, so the six "shown" states are written out.
const shown = [
  'group-data-[active=0]/story:translate-y-0 group-data-[active=0]/story:opacity-100',
  'group-data-[active=1]/story:translate-y-0 group-data-[active=1]/story:opacity-100',
  'group-data-[active=2]/story:translate-y-0 group-data-[active=2]/story:opacity-100',
  'group-data-[active=3]/story:translate-y-0 group-data-[active=3]/story:opacity-100',
  'group-data-[active=4]/story:translate-y-0 group-data-[active=4]/story:opacity-100',
  'group-data-[active=5]/story:translate-y-0 group-data-[active=5]/story:opacity-100',
];

function Screen({ index, title, children }: { index: number; title: string; children: ReactNode }) {
  return (
    <div
      className={clsx(
        'absolute inset-0 translate-y-3 p-4 opacity-0 transition duration-(--duration-slow) ease-(--ease-standard)',
        shown[index],
      )}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Step {index + 1} of 6</p>
      <p className="mt-1 text-lg font-bold text-ink">{title}</p>
      <div className="mt-4 space-y-3 text-sm">{children}</div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-md border border-divider px-3 py-2">
      <span className="block text-xs text-muted">{label}</span>
      <span className="block font-medium text-ink">{value}</span>
    </div>
  );
}

function Response({ when, chosen = false, dimmed = false }: { when: string; chosen?: boolean; dimmed?: boolean }) {
  return (
    <div
      className={clsx(
        'flex items-center gap-3 rounded-lg border p-3 transition-opacity',
        chosen ? 'border-primary bg-primary-soft' : 'border-divider',
        dimmed && 'opacity-50',
      )}
    >
      <ShieldCheck size={20} weight="bold" className="shrink-0 text-primary" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-ink">Verified engineer</span>
        <span className="block text-muted">{when}</span>
      </span>
      {chosen ? (
        <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-white">Chosen</span>
      ) : (
        <span className="flex items-center font-semibold text-ink">
          <CurrencyInr size={14} weight="bold" />
          Quoted
        </span>
      )}
    </div>
  );
}

export function StoryScreens() {
  return (
    <div className="mx-auto w-full max-w-[22rem] rounded-[2.25rem] border-[7px] border-surface-dark bg-surface-dark shadow-lg">
      <div className="overflow-hidden rounded-[1.75rem] bg-surface">
        <div className="flex items-center justify-between border-b border-divider px-4 py-3">
          <span className="text-sm font-bold tracking-wide text-primary">DOTMEDIXA</span>
          <span className="text-xs text-muted">Example</span>
        </div>
        <div className="relative h-[27rem]">
          <Screen index={0} title="Post a job">
            <Field label="Machine" value="CT scanner" />
            <Field label="Job type" value="Breakdown repair" />
            <Field label="Urgency" value={<span className="font-semibold text-accent">Urgent</span>} />
            <Field label="Fault" value="Stops mid-scan with an error" />
            <span className="mt-2 flex min-h-10 items-center justify-center rounded-md bg-primary font-semibold text-white">
              Post job
            </span>
          </Screen>

          <Screen index={1} title="New job alerts">
            {['CT · Breakdown repair · Pune', 'MRI · Preventive maintenance · Mumbai'].map((line) => (
              <div key={line} className="flex gap-3 rounded-lg border border-divider p-3">
                <Bell size={20} weight="bold" className="mt-0.5 shrink-0 text-primary" />
                <span>
                  <span className="block font-semibold text-ink">New job that matches you</span>
                  <span className="block text-muted">{line}</span>
                </span>
              </div>
            ))}
            <p className="text-muted">The hospital’s name stays hidden. A summary email comes daily at 9 am.</p>
          </Screen>

          <Screen index={2} title="Responses">
            <Response when="Can come today, 4 pm" />
            <Response when="Can come tomorrow, 10 am" />
            <div className="rounded-lg bg-surface-alt p-3">
              <span className="block text-xs font-semibold uppercase tracking-[0.1em] text-muted">
                Question on the job
              </span>
              <span className="mt-1 block text-ink">Which error does the console show?</span>
            </div>
          </Screen>

          <Screen index={3} title="Choose one">
            <Response when="Can come today, 4 pm" chosen />
            <Response when="Can come tomorrow, 10 am" dimmed />
            <p className="text-muted">You compare profile, experience and the quoted charge.</p>
          </Screen>

          <Screen index={4} title="Introduction call">
            <div className="flex items-center justify-between rounded-lg bg-surface-alt px-4 py-6">
              {['Hospital', 'Coordinator', 'Engineer'].map((who, position) => (
                <span key={who} className="flex flex-col items-center gap-2 text-xs font-semibold text-ink">
                  <span
                    className={clsx(
                      'flex size-11 items-center justify-center rounded-full',
                      position === 1 ? 'bg-primary text-white' : 'bg-surface text-primary',
                    )}
                  >
                    <Phone size={20} weight="bold" />
                  </span>
                  {who}
                </span>
              ))}
            </div>
            <p className="text-muted">
              The coordinator confirms who is who, introduces you and leaves the call. You agree the work directly.
            </p>
          </Screen>

          <Screen index={5} title="Job closed">
            <div className="flex flex-col items-center rounded-lg bg-surface-alt px-4 py-6 text-center">
              <CheckCircle size={48} weight="fill" className="text-success" />
              <span className="mt-2 text-base font-bold text-ink">Fault resolved</span>
            </div>
            <Field label="Spare part needed" value="No" />
            <Field label="Service history" value="Added to this CT scanner" />
          </Screen>
        </div>
      </div>
    </div>
  );
}

import type { Icon } from '@phosphor-icons/react';

export interface Feature {
  icon: Icon;
  title: string;
  text: string;
}

/** Two to four short points with an icon each: two columns from tablet width, one on phones. */
export function FeatureGrid({ features }: { features: readonly Feature[] }) {
  return (
    <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2" data-reveal-stagger>
      {features.map(({ icon: FeatureIcon, title, text }) => (
        <li key={title} className="flex gap-5">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-surface-alt text-primary">
            <FeatureIcon aria-hidden="true" size={26} />
          </span>
          <div>
            <h3 className="text-lg font-semibold text-ink">{title}</h3>
            <p className="mt-2 text-muted">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

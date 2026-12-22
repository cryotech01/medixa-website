import type { Icon } from '@phosphor-icons/react';

export interface Feature {
  icon: Icon;
  title: string;
  text: string;
}

/**
 * Two to four short points with an icon each, as cards in the site's one card style (UI brief §7): two columns from
 * tablet width, one on phones. Not links, so they do not lift.
 */
export function FeatureGrid({ features }: { features: readonly Feature[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5" data-reveal-stagger>
      {features.map(({ icon: FeatureIcon, title, text }) => (
        <li key={title} className="flex gap-5 rounded-xl border border-divider bg-surface p-6">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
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

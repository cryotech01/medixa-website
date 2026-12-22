import { site } from '@/content/site';

/** The equipment categories as a wrapping list of labels. */
export function EquipmentList() {
  return (
    <ul className="flex flex-wrap gap-2 sm:gap-3" data-reveal-stagger>
      {site.equipmentCategories.map((category) => (
        <li
          key={category}
          className="rounded-full border border-divider bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors duration-(--duration-fast) hover:border-primary hover:text-primary sm:text-base"
        >
          {category}
        </li>
      ))}
    </ul>
  );
}

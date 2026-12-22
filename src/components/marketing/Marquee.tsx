/**
 * A slowly gliding strip of labels (UI brief §6). CSS moves two copies of the list so the loop is seamless; the
 * second copy is hidden from screen readers, so the list is read once. No button (owner, 2026-12-22): it stops while
 * the pointer is over it, and, so that keyboard and touch users can stop it too (WCAG 2.2.2), while it has focus: the
 * strip is focusable, so a Tab or a tap stops it and leaving it starts it again. With reduced motion it is a plain
 * wrapped list (globals.css, `.marquee`). No JavaScript.
 */
export function Marquee({ items, label }: { items: readonly string[]; label: string }) {
  const list = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex items-center">
      {items.map((item) => (
        <li key={item} className="flex items-center">
          <span className="whitespace-nowrap rounded-full border border-divider bg-surface px-5 py-2.5 text-base font-semibold text-ink">
            {item}
          </span>
          <span aria-hidden="true" className="mx-4 size-1.5 rounded-full bg-accent" />
        </li>
      ))}
    </ul>
  );

  return (
    <div
      data-marquee
      role="region"
      aria-label={label}
      tabIndex={0}
      className="marquee marquee-viewport min-w-0 cursor-default overflow-hidden rounded-full"
    >
      <div className="marquee-track flex">
        {list(false)}
        {list(true)}
      </div>
    </div>
  );
}

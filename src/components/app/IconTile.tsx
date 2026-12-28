import type { Icon } from '@phosphor-icons/react';

/** The icon of a card, on the soft blue square of the public site. */
export function IconTile({ icon: TileIcon }: { icon: Icon }) {
  return (
    <span className="grid size-12 shrink-0 place-items-center rounded-md bg-primary-soft text-primary">
      <TileIcon aria-hidden="true" size={26} />
    </span>
  );
}

import type { Icon } from '@phosphor-icons/react';
import { ArrowRight } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { IconTile } from './IconTile';

/** A part of a workspace on its overview: what it is, and how it stands. */
export function LinkCard({
  href,
  icon,
  title,
  text,
  children,
}: {
  href: string;
  icon: Icon;
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="lift group flex h-full flex-col rounded-lg border border-divider bg-surface p-5 hover:border-primary"
    >
      <span className="flex items-center justify-between gap-3">
        <IconTile icon={icon} />
        <ArrowRight aria-hidden="true" size={20} className="text-muted group-hover:text-primary" />
      </span>
      <span className="mt-4 text-lg font-semibold">{title}</span>
      <span className="mt-1 text-sm text-muted">{text}</span>
      {children ? <span className="mt-3 block font-semibold">{children}</span> : null}
    </Link>
  );
}

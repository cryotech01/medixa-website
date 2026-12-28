'use client';

import Link from 'next/link';
import { useId } from 'react';

import { IconTile } from '@/components/app/IconTile';
import { ListState } from '@/components/app/ListState';
import { useUnread } from '@/features/notifications/useUnread';

import { useRememberWorkspace } from './useRememberWorkspace';
import { useWorkspaces } from './workspaces';

/** The doors to the person's work, on the personal home page. */
export function WorkspaceCards() {
  const { contexts, work } = useWorkspaces();
  const remember = useRememberWorkspace();
  const unread = useUnread();
  const id = useId();
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-xl font-semibold">
        Where you work
      </h2>
      {!contexts.data ? (
        <div className="mt-4 rounded-lg border border-divider">
          <ListState error={contexts.error} onRetry={contexts.refetch} />
        </div>
      ) : work.length === 0 ? (
        <p className="mt-2 max-w-2xl text-muted">
          You do not belong to a hospital or centre, and have no engineer profile. When a hospital invites you, the
          invitation appears on this page.
        </p>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {work.map((workspace) => {
            const count = unread.of(workspace.choice);
            return (
              <li key={workspace.key}>
                <Link
                  href={`/app${workspace.query}`}
                  onClick={() => remember(workspace)}
                  className="lift flex h-full flex-col gap-4 rounded-lg border border-divider bg-surface p-5 hover:border-primary"
                >
                  <span className="flex items-start justify-between gap-3">
                    <IconTile icon={workspace.icon} />
                    {count > 0 ? (
                      <span className="rounded-full bg-accent px-2.5 py-0.5 text-sm font-bold text-white">
                        {count} new
                      </span>
                    ) : null}
                  </span>
                  <span className="min-w-0">
                    <span className="block break-words text-lg font-semibold leading-snug">{workspace.name}</span>
                    <span className="mt-1 block text-sm text-muted">{workspace.kind}</span>
                    <span className="block text-sm text-muted">{workspace.state}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

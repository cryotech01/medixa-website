'use client';

import { CaretUpDown, Check } from '@phosphor-icons/react/dist/ssr';
import clsx from 'clsx';
import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';

import { useRememberWorkspace } from './useRememberWorkspace';
import type { Workspace } from './workspaces';

/** Shows which workspace the menu below belongs to, and changes it. */
export function WorkspaceSwitcher({ all, current }: { all: readonly Workspace[]; current: Workspace }) {
  const [isOpen, setIsOpen] = useState(false);
  const remember = useRememberWorkspace();
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();
  useEffect(() => {
    if (!isOpen) return;
    const close = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [isOpen]);

  const CurrentIcon = current.icon;
  return (
    <div
      ref={box}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !isOpen) return;
        setIsOpen(false);
        button.current?.focus();
      }}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        onClick={() => setIsOpen(!isOpen)}
        className="flex min-h-14 w-full items-center gap-3 rounded-lg border border-divider bg-surface px-3 py-2 text-left transition-colors duration-(--duration-fast) hover:border-primary"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-md bg-primary text-white">
          <CurrentIcon aria-hidden="true" size={22} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="sr-only">Change workspace, now </span>
          <span className="line-clamp-2 break-words text-[0.9375rem] font-semibold leading-snug">{current.name}</span>
          <span className="block text-sm leading-snug text-muted">{current.kind}</span>
        </span>
        <CaretUpDown aria-hidden="true" size={20} className="shrink-0 text-muted" />
      </button>
      {isOpen ? (
        <ul
          id={listId}
          aria-label="Workspaces"
          className="message-in mt-2 rounded-lg border border-divider bg-surface p-1.5 shadow-md"
        >
          {all.map((workspace) => {
            const isCurrent = workspace.key === current.key;
            const WorkspaceIcon = workspace.icon;
            return (
              <li key={workspace.key}>
                <Link
                  href={`/app${workspace.query}`}
                  aria-current={isCurrent ? 'true' : undefined}
                  onClick={() => {
                    setIsOpen(false);
                    remember(workspace);
                  }}
                  className={clsx(
                    'flex min-h-14 items-center gap-3 rounded-md px-2.5 py-2',
                    isCurrent ? 'bg-primary-soft' : 'hover:bg-surface-alt',
                  )}
                >
                  <WorkspaceIcon aria-hidden="true" size={22} className="shrink-0 text-primary" />
                  <span className="min-w-0 flex-1">
                    <span className="block break-words font-semibold leading-snug">{workspace.name}</span>
                    <span className="block text-sm text-muted">{workspace.kind}</span>
                  </span>
                  {isCurrent ? (
                    <Check aria-hidden="true" size={18} weight="bold" className="shrink-0 text-primary" />
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

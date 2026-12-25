'use client';

import { List, X } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

import { DocumentLink } from '@/components/ui/DocumentLink';
import { companyNavigation, mainNavigation, site } from '@/content/site';

/**
 * Phone and tablet menu as a native modal <dialog>: the browser traps focus, makes the page behind inert, closes on
 * Escape and returns focus to the button. No library needed. It slides in with CSS (globals.css) and closes itself
 * after a navigation.
 */
export function MobileMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-controls="site-menu"
        onClick={() => dialog.current?.showModal()}
        className="-mr-2 inline-flex size-12 items-center justify-center rounded-md text-ink hover:bg-surface-alt lg:hidden"
      >
        <List aria-hidden="true" size={26} weight="bold" />
        <span className="sr-only">Open menu</span>
      </button>

      <dialog
        id="site-menu"
        ref={dialog}
        aria-label="Menu"
        className="site-menu ml-auto h-dvh max-h-none w-[min(22rem,88vw)] max-w-none bg-surface p-0 text-ink shadow-lg"
        onClick={(event) => {
          // A click on the backdrop (outside the panel) closes the menu.
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="flex min-h-full flex-col px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[env(safe-area-inset-top)]">
          <div className="flex h-16 items-center justify-between">
            <span className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">Menu</span>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="-mr-2 inline-flex size-12 items-center justify-center rounded-md hover:bg-surface-alt"
            >
              <X aria-hidden="true" size={24} weight="bold" />
              <span className="sr-only">Close menu</span>
            </button>
          </div>
          <nav aria-label="Main" className="mt-2">
            <ul className="divide-y divide-divider border-y border-divider">
              {[...mainNavigation, ...companyNavigation].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? 'page' : undefined}
                    className="flex min-h-13 items-center text-lg font-medium aria-[current=page]:text-primary"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <DocumentLink
            href="/app"
            className="mb-3 mt-auto flex min-h-12 items-center justify-center rounded-md border border-control-border px-5 font-semibold hover:border-primary hover:text-primary"
          >
            Sign in
          </DocumentLink>
          <a
            href={`mailto:${site.supportEmail}`}
            className="flex min-h-12 items-center justify-center rounded-md bg-primary px-5 font-semibold text-white hover:bg-primary-hover"
          >
            Write to us
          </a>
        </div>
      </dialog>
    </>
  );
}

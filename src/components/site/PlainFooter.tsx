import clsx from 'clsx';

import { DocumentLink } from '@/components/ui/DocumentLink';
import { legalNavigation, site } from '@/content/site';

const linkClass = 'inline-flex min-h-11 items-center underline-offset-4 hover:text-primary hover:underline';

/** Slim footer of the sign-in pages and the app. */
export function PlainFooter({ className, isWide = false }: { className?: string; isWide?: boolean }) {
  return (
    <footer className={clsx('border-t border-divider pb-[env(safe-area-inset-bottom)] text-sm text-muted', className)}>
      <ul className={clsx('container-page flex flex-wrap gap-x-6 py-2', isWide && 'lg:max-w-none lg:px-6')}>
        {legalNavigation.map((link) => (
          <li key={link.href}>
            <DocumentLink href={link.href} className={linkClass}>
              {link.label}
            </DocumentLink>
          </li>
        ))}
        <li>
          <a href={`mailto:${site.supportEmail}`} className={linkClass}>
            {site.supportEmail}
          </a>
        </li>
      </ul>
    </footer>
  );
}

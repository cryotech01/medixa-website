import type { ComponentProps } from 'react';

/**
 * A link that opens its page as a new document, not inside the current one. Used between the public pages, the sign-in
 * pages and the app: each group has its own Content-Security-Policy, which the browser reads only when a document
 * loads, and nothing of one group (such as the Turnstile script) stays in memory for the next (design §2, C8).
 */
export function DocumentLink({ href, children, ...rest }: ComponentProps<'a'> & { href: string }) {
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}

import type { ReactNode } from 'react';

import { ScrollMotion } from '@/components/motion/ScrollMotion';
import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader } from '@/components/site/SiteHeader';
import { analyticsToken } from '@/config';

// Public pages: header, footer, scroll motion and nothing from the signed-in app (design §9: no app code on public
// pages). Cloudflare Web Analytics (design Q5, no cookies) is added only here and only when its token is set;
// scripts/csp.ts then allows its two origins on these pages (scripts/csp-policy.ts).
export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <ScrollMotion />
      {analyticsToken ? (
        <script
          defer
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon={JSON.stringify({ token: analyticsToken })}
        />
      ) : null}
    </>
  );
}

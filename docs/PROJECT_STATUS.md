# medixa-website — Project Status

Last updated: 2026-12-22

| | |
|---|---|
| Design | `01-frontend-design.md`: **Proposed, built slice by slice**. Answered by the owner on 2026-12-22: Q1, Q2, Q10 (W0); Q4–Q9 as recommended, Q11 (**DOTMEDIXA**) and GSAP for motion (W1). Open: Q3 (real photos) |
| Brand | Received 2026-12-22 (`DOTMEDIXA_Logo_Package`, kept out of git); recorded in design §7.1 |
| Current slice | **W1 — Public website: built** on `feat/w1-public-site` (pushed, not merged). Waits for the owner's review of the copy and look (Q8) |
| Next slice | W2 — Sign-in (register, login, two-factor, email verification, password reset), against the local backend |
| Done before | **W0 — Foundation**: merged into `main` 2026-12-22 after CI passed on GitHub; repository `cryotech01/medixa-website` (private) |

## W1 — Public website (2026-12-22)

**Built:**

- **Pages:** `/`, `/for-hospitals`, `/for-engineers`, `/how-it-works`, `/verification`, `/faq`, `/cities`,
  `/cities/pune`, `/cities/mumbai`, `/about`, `/contact`, `/security`, and `/terms` and `/privacy` as "being
  prepared" pages (noindex until legal approves, OD-23). A helpful 404.
- **Header and footer:** sticky header with the current page marked; a phone menu built on the native `<dialog>`
  (focus trap, Escape, focus return, no library); footer with platform, company, city and legal links.
- **Content as data** (`src/content/`): every fact checked against the backend's business rules and seed data
  (job types, verification documents, organization checklist, alerts with a daily 9 am email, the 48-hour not-taken
  rule, private feedback, staff two-factor). How to change it: `docs/02-content-guide.md`.
- **Cities built to grow across India** (owner, 2026-12-22): one entry per city in `src/content/cities.ts`
  (`planned` → `launching` → `live`); pages, sitemap, footer, cards and structured data follow. City pages stay
  `noindex` until they have real local details (Q6).
- **Motion:** GSAP 3.15 with ScrollTrigger (owner's choice; licence checked, design D7): section reveals, staggered
  cards, the step line that fills as you scroll, the active step, slight photo parallax on desktop, header shadow.
  GSAP (about 45 KB compressed in two chunks) is downloaded only after the first scroll, touch or key press. CSS for the
  hero, the menu slide-in and the FAQ opening. Nothing moves with reduced motion; everything is readable without
  JavaScript.
- **SEO:** a title, description, canonical URL and Open Graph data per page; JSON-LD `Organization` and `WebSite`
  (home), `Service` (audience and city pages), `FAQPage`, `BreadcrumbList` (inner pages); a sitemap of indexable
  pages only.
- **Photos:** four branded line-drawing placeholders in a fixed 4:3 frame (`src/content/media.ts`), ready to be
  swapped for real photos (Q3).
- **Analytics (Q5):** Cloudflare Web Analytics, off until `NEXT_PUBLIC_CF_ANALYTICS_TOKEN` is set; the CSP step then
  allows its two origins on those pages only. JSON-LD data blocks are no longer hashed into the CSP (they never run).
- **Dependencies:** added `gsap` 3.15.1 and `@phosphor-icons/react` 2.1.10 (server-rendered icons, no JavaScript).
  `radix-ui` is not added yet: W1 needs no dialog library (design D6).

**Found while building:**

- Reveals first used GSAP's `autoAlpha`, which also sets `visibility: hidden` and hid headings below the screen
  from screen readers until scrolled to. Caught by the browser tests; reveals now use opacity only.
- axe measured contrast while the hero card was still fading in; the test helper now waits for animations to end.
- Safari does not focus a button on tap, so the menu's focus return is tested from the keyboard.

**Recorded run (2026-12-22, Windows 11, Node 24.21.0, from a clean `out/`, `.next/` and `test-results/`):**

| Check | Result |
|---|---|
| `npm run format:check` | clean |
| `npm run lint` | 0 problems |
| `npm run typecheck` | 0 errors |
| `npm test` | 3 files, **34 passed**, 0 failed |
| `npm run build` | succeeded; 16 pages, CSP added to each |
| `npx playwright test` | **214 passed**, 0 failed, 5 skipped (phone-only and desktop-only tests on the other sizes, by design). Covers every page on three sizes: one `<h1>`, title, description, canonical, robots rule, structured data, axe WCAG 2.2 AA, no sideways scroll, no CSP violation or console error; the sitemap; every internal link; the phone menu; the FAQ without JavaScript; GSAP absent from the first load and loaded on the first scroll; reveals; reduced motion |
| `npm run lhci` (mobile, 4 pages × 3 runs: `/`, `/for-hospitals`, `/how-it-works`, `/faq`) | every assertion passed; **performance, accessibility, best practices and SEO 1.00 in all 12 runs**; LCP 0.76–0.93 s, CLS 0, TBT 41–59 ms; JavaScript 149 KB transferred (budget 160 KB), 0 third-party requests. An earlier run the same day had one outlier (`/how-it-works` performance 0.93, TBT 320 ms) |
| `npm audit --omit=dev --audit-level=high` | 0 vulnerabilities |

**Waiting for the owner:** review of all W1 text and the look (Q8); real photos (Q3); local details for Pune and
Mumbai to make the city pages indexable (Q6); the Cloudflare Pages project and the analytics token when the site goes
online.

## W0 — Foundation (2026-12-22)

**Built:** Next.js 16.5 static export, TypeScript 6.0 strict, Tailwind CSS 4.3 with the brand tokens
(`src/styles/tokens.css`), Montserrat self-hosted, root layout with skip link, header and footer with the brand logos,
holding home page, 404 page, `robots.txt`, `sitemap.xml`, web app manifest, `security.txt`, `_headers`, the per-page
hash-based Content-Security-Policy (`scripts/csp.ts`), the Windows prefetch fix (`scripts/fix-windows-export.ts`),
unit tests, browser tests, Lighthouse CI, the CI workflow.

**Found while building:** Next.js 16.5's static export writes prefetch files into the wrong place **on Windows only**
(`path.relative` gives backslashes; `node_modules/next/dist/export/index.js`), so every prefetch answered 404 locally.
Production builds on Linux and is not affected. `scripts/fix-windows-export.ts` renames the files on Windows and does
nothing elsewhere; remove it once Next.js fixes the export.

**Recorded run (2026-12-22, Windows 11, Node 24.21.0, from a clean `out/` and `.next/`):**

| Check | Result |
|---|---|
| `npm run format:check` | clean |
| `npm run lint` | 0 problems |
| `npm run typecheck` | 0 errors |
| `npm test` | 3 files, **30 passed**, 0 failed |
| `npm run build` | succeeded; CSP added to 3 pages |
| `npm run test:e2e` | **28 passed**, 0 failed, 2 skipped (the keyboard skip-link test runs on desktop only, by design) |
| CSP check proven | an injected inline script in `out/index.html` was blocked and failed the tests (`csp: script-src-elem: inline`); rebuilt clean afterwards |
| `npm run lhci` (mobile, 3 runs, every assertion passed) | performance 1.00 in all runs, accessibility 1.00, best practices 1.00, SEO 1.00; LCP 0.78–0.86 s, CLS 0, TBT 43–51 ms; JavaScript 145 KB transferred (budget 160 KB), 0 third-party requests. An earlier run the same day scored 0.99 once (TBT 121 ms) |
| `npm audit --omit=dev --audit-level=high` | 0 vulnerabilities |

**CI on GitHub (2026-12-22, commit `2e2c583`, which added `.github/dependabot.yml`):** all three jobs passed
(checks; build, browser tests and Lighthouse budgets on Linux; secret scan), as reported by the owner. GitHub Actions
had to be allowed in the repository settings first.

Not yet done: a deployment to Cloudflare Pages (with W1 or when the owner wants the holding page online).

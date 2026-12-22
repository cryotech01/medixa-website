# medixa-website — Project Status

Last updated: 2026-12-22

| | |
|---|---|
| Design | `01-frontend-design.md`: **Proposed**. The owner asked to go ahead on 2026-12-22; W0 is built on the recommended answers to Q1 (stack), Q2 (Cloudflare Pages) and Q10 (repository and git flow). Q11 decided 2026-12-22: the brand name users see is **DOTMEDIXA**. Q3 (photos) and Q4–Q9 are needed before W1 |
| Brand | Received 2026-12-22 (`DOTMEDIXA_Logo_Package`, kept out of git); recorded in design §7.1 |
| Current slice | **W0 — Foundation: done.** Merged into `main` on 2026-12-22 after CI passed on GitHub (all three jobs, confirmed by the owner); repository `cryotech01/medixa-website` (private) |
| Next slice | W1 — Public website (needs answers to Q3–Q9) |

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

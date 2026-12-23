# medixa-website — Project Status

Last updated: 2026-12-23

| | |
|---|---|
| Design | `01-frontend-design.md`: **Proposed, built slice by slice**. Answered by the owner on 2026-12-22: Q1, Q2, Q10 (W0); Q4–Q9 as recommended, Q11 (**DOTMEDIXA**) and GSAP for motion (W1). Open: Q3 (real photos) |
| Brand | Received 2026-12-22 (`DOTMEDIXA_Logo_Package`, kept out of git); recorded in design §7.1 |
| Current slice | **W1 — Public website: built**, merged into `main` 2026-12-22. Waits for the owner's review of the copy and look (Q8) |
| Next slice | W2 — Sign-in (register, login, two-factor, email verification, password reset), against the local backend |
| Done before | **W0 — Foundation**: merged into `main` 2026-12-22 after CI passed on GitHub; repository `cryotech01/medixa-website` (private) |

## Coming soon page (2026-12-23)

The website was online at `dotmedixa.com` for a short time on 2026-12-23. The owner then asked to show only a "coming
soon" page until launch. `wrangler.jsonc` now publishes `coming-soon/` instead of `out/`; every address shows that page.

| Check | Result |
|---|---|
| `npm run format:check`, `npm run lint`, `npm run typecheck` | clean (lint: 4 warnings, only in the local git-ignored `.wrangler/` cache) |
| `npm test` | 4 files, **39 passed**, 0 failed |
| `wrangler deploy --dry-run` | succeeded |
| Page served by `wrangler dev`, Chromium at 360 and 1280 px | no console errors, no axe violations, no sideways scrolling; old page addresses show "Coming soon" |
| `npm run test:e2e`, `npm run lhci` | not run here: the website's code did not change |

**Animated version with "Notify me" (2026-12-23, approved by the owner and live since 2026-12-23):**

- **Look:** "Coming soon" and "Stay tuned" over a horizon with rising light, on one screen without scrolling, everything on
  one centre line. The letters are lit from below; a band of light crosses them together with a glint on the horizon. CSS
  only, no scripts. "Pause animation" stops the continuous movement (WCAG 2.2.2); nothing moves with reduced motion. The
  owner did not choose the earlier versions (CT scanner; repaired scan; same horizon with heavy white text).
- **Notify me** (asked for by the owner): `worker/notify.ts` saves the email address and the date in Cloudflare KV, nothing
  else. Only our own page can send; at most 5 tries a minute per visitor; a hidden field stops simple spam programs. No
  email is sent yet. The page promises to use the address only to tell people when we open. Open points: the privacy policy
  is not ready, and the list must be deleted after the launch message.

| Check | Result |
|---|---|
| `npm run format:check`, `npm run lint` (without the local `.wrangler/` cache), `npm run typecheck` | clean |
| `npm test` | 5 files, **50 passed**, 0 failed |
| Nine checks in Chromium (320×568 to 1920×1080) and WebKit (390×844) | no scrolling, nothing cut off, no console errors, no axe violations |
| Form in Chromium and WebKit with `wrangler dev` | address saved, thank-you message shown, wrong address refused, repeated tries refused |
| `wrangler deploy --dry-run` | succeeded |
| First deployment, by `wrangler deploy` from the developer's computer | succeeded; Cloudflare created the KV storage `medixa-website-emails` |
| Live site, 19 old and new addresses on `dotmedixa.com` and `*.workers.dev` | all show "Coming soon"; `http://` and `www` forward to `https://dotmedixa.com` |
| Live form in Chromium | test address saved, then deleted |
| Open | Cloudflare's Git builds did not publish the pushes to `main` (cause not found), so GitHub Actions publishes instead; its first publication was version `522168a2` (13:23 UTC), after the key got the "Workers Scripts: Edit" permission. Cloudflare's own analytics script is added to the page and blocked by our CSP: switch it off in the dashboard |
| `npm run test:e2e`, `npm run lhci` | not run: they test the website, which did not change |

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

### W1 visual refresh (2026-12-22, owner: "make it professional, animated and attractive")

Working brief: `docs/03-ui-brief.md`. Changes:

- **Hero:** blueprint grid background; status pill whose dot pulses three times; a red underline that draws itself
  under "imaging machines" (the heading text itself is never hidden, so LCP is unaffected); trust ticks; the example
  job card with a scan line (three passes, then stops), responses that pop in, and the coordinator chip last; slight
  drift on desktop scroll.
- **Scroll story** (home, `/how-it-works`, city pages): six example product screens in a phone frame beside the steps
  on desktop: post, alert, responses, choose, introduction call, closed. The screen follows the step in the middle of
  the window. Hidden from screen readers (the steps carry the content); screen 1 without JavaScript.
- **Rhythm:** sections alternate white, a Medical Blue tint (new token `primary-soft` #E8F1F8, contrast tested), white
  and charcoal. The trust section is now a charcoal band with white text.
- **Cards:** coloured top rule, larger icons, lift on hover and focus; city cards and role cards too. Inner-page heroes
  get the blueprint grid and a self-drawing red rule; the closing band gets a grid and larger type.
- **Accessibility:** every CSS loop stops after three cycles (WCAG 2.2.2), checked by a test.
- **Hero revised** (owner, same day): deep Medical Blue band with white text and an example job screen with a progress
  line, responses and two floating notes; the whole hero fits in one desktop screen (UI brief §3, row 1).
- **Two-level header and equipment marquee** (owner, same day; UI brief §6): a slim charcoal top bar (cities; About,
  Verification, Security, support email) above the sticky main bar; the equipment list glides as a CSS marquee that
  stops on hover, keyboard focus or a tap, with no button (owner's choice) and no movement with reduced motion.
- **One family of pages** (owner, same day; UI brief §7): every inner page opens on a light hero (blue tint to white, the same
  grid); the bold blue band stays on the home page alone (owner, §7.3); feature points, checklists and link cards share one card style; every inner page ends with "Where to
  go next", three cards to related pages (summaries written once in `src/content/pages.ts`); About shows the city
  cards; Verification's documents note is a highlighted panel.

**Recorded run (2026-12-22, from a clean `out/`, `.next/`, `test-results/`, `.lighthouseci/`):** format, lint,
typecheck clean; `npm test` 3 files, **37 passed**; build 16 pages with CSP; `npx playwright test` **221 passed**,
0 failed, 7 skipped (phone-only and desktop-only tests on the other sizes); the motion tests also passed three times in
a row (`--repeat-each=3`, 66 passed); `npm run lhci` 4 pages × 3 runs, every assertion passed, **all four
categories 1.00 in all 12 runs**, LCP 0.76–0.93 s, CLS 0, TBT 39–78 ms, JavaScript 149 KB; `npm audit` 0
vulnerabilities.

### Fix: equipment list shown twice with reduced motion (2026-12-23, `fix/marquee-reduced-motion`)

With reduced motion, the marquee's second copy stayed visible and the corner labels were cut off: the utility classes
`flex`, `overflow-hidden` and `rounded-full` win over the `components` layer, so the reduced-motion rules could not undo
them. The layout now lives in `globals.css`. New browser test "shows each label once, with nothing cut off"; it failed
before the fix (2 labels instead of 1).

**Recorded run (2026-12-23):** format, lint, typecheck clean; `npm test` **37 passed**; build 16 pages with CSP;
`npx playwright test`, run per screen size in parallel, **276 passed**, 0 failed, 9 skipped; Lighthouse on `/` only (the
only page with the marquee), 3 runs, every assertion passed, performance 0.98, 1.00, 1.00, the other categories 1.00.

### New home page hero (2026-12-23, `feat/w1-hero-photo`, owner request)

One large picture (generated, supplied by the owner) that fades into Medical Blue behind plain text, a fine grid, three
facts on a ruled line, no animation (UI brief §8). Removed: `HeroVisual`, `BlueBand`, `StatusPill` and their five CSS
animations. The wording is unchanged.

**Found while building:** the iPhone test browser could not open AVIF, and older iPhones cannot either, so the picture
also exists as WebP. With one full-size file the largest paint was 2.04 s and failed the 2.0 s budget; phones now get a
960 px file. Two later builds still had runs at 2.2 s; the final one did not. The reduced-motion marquee test sometimes
counted 0.01 ms colour transitions in Safari; it now counts animations only.

**Recorded run (2026-12-23, final build):** format, lint, typecheck clean; `npm test` **37 passed**; build 16 pages with
CSP; `npx playwright test`, run in parallel parts, **279 passed**, 0 failed, 9 skipped; Lighthouse on `/` only, 5 runs, every
assertion passed, performance 0.99–1.00, accessibility, best practices and SEO 1.00, LCP 1.59–1.61 s.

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

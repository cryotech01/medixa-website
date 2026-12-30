# medixa-website — Project Status

Last updated: 2026-12-30

| | |
|---|---|
| Design | `01-frontend-design.md`: **Proposed, built slice by slice**. Answered by the owner on 2026-12-22: Q1, Q2, Q10 (W0); Q4–Q9 as recommended, Q11 (**DOTMEDIXA**) and GSAP for motion (W1). Open: Q3 (real photos) |
| Brand | Received 2026-12-22 (`DOTMEDIXA_Logo_Package`, kept out of git); recorded in design §7.1 |
| Current slice | **W8 — Close-out**: **built** on `feat/w8-close-out` (2026-12-30), not merged yet |
| Next slice | W9 — Release readiness (design §14) |
| Done before | **W7 — Work, professional side**: merged into `main` (pull request 7). **W6 — Jobs, requester side**: merged into `main` (pull request 6). **W5 — Organizations and equipment**: merged into `main` 2026-12-28 (pull request 5). **W4 — Professional profile and verification**: merged into `main` (pull request 4). **W3 — Account and contexts**: merged into `main` 2026-12-25. **W2 — Sign-in**: merged into `main` 2026-12-25. **W1 — Public website**: merged into `main` 2026-12-22; the owner's review of the copy and look (Q8) is planned before launch. **W0 — Foundation**: merged into `main` 2026-12-22 after CI passed on GitHub; repository `cryotech01/medixa-website` (private) |

## Before launch (owner, 2026-12-25: these can wait until just before launch)

**From the owner:** review of the copy and look (Q8); real photos (Q3); local details for Pune and Mumbai (Q6); approved
terms and privacy policy (OD-23; the live "Notify me" form already collects addresses); Cloudflare's automatic analytics
script switched off on the coming soon page; a Cloudflare Turnstile site key for the sign-up forms.

**At launch:** set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` in the deploy job of `.github/workflows/ci.yml` (without it the sign-up and
password-reset forms say that they are not available), `NEXT_PUBLIC_FILES_ORIGIN` there too (the origin of the S3 photo links;
without it profile photos do not show), and `CAPTCHA_PROVIDER=turnstile` with the secret key on the backend's
server; save the "Notify me" list, switch `wrangler.jsonc` to `out/`, send
the launch message, delete the list; optionally set the analytics token.

## W8 — Close-out (2026-12-30)

**Built:** on the job page, for the person who posted it or an admin: close with an answer (yes, partly, no) and notes, say that
the work does not go ahead (48 hours from the introduction), private feedback (30 days from the close). On the assignment page,
for the engineer: the report with up to five spare parts (once, until 7 days after the close), "does not go ahead", private
feedback, and the requester's answer. Both sides read the report. No new page and no new dependency.

**Decided while building:** what is too late is not offered, measured at the moment of the API's last answer; the API decides. The
API never says whether feedback was given, so the form shows again on a later visit, and a second one is explained as already
given. The report and the feedback form are shared by both sides (`components/app`).

**Live tests:** the coordinator's call has no screen here, so the test writes it to its own test database (`journeys.ts`), without
the connect it uses.

| Check | Result |
|---|---|
| `format:check`, `eslint src tests`, `npm run typecheck`, `npm test` | clean, **100 passed** |
| `npm run build` | succeeded, 46 pages with CSP |
| `npx playwright test jobs work`, six workers with traces | 138 passed, 12 failed, nearly all while closing the browser at the 30 s limit. 10 of the 12 were on Android; those passed when repeated with two workers |
| `npx playwright test --workers=4 --trace=off`, all files on three screens | **690 passed**, 9 skipped by design, 0 failed (6.5 min) |
| `npm run test:live -- --trace=off` with `LIVE_API_PORT=4010` and a build for that port | **40 passed** (6 new) |
| `npm run lhci` (4 public pages × 3) | every assertion passed |
| `npm audit --omit=dev --audit-level=high` | 0 vulnerabilities |
| Not done | manual screen-reader pass; the coordinator's call through the admin app, which does not exist yet |

## W7 — Work, professional side (2026-12-29)

**Built:** `/app/work` (open jobs that fit the profile, with filters), `/app/work/job?id=` (the job, and the form to respond),
`/app/work/responses` and `/app/work/response?id=` (status, offer, change, withdraw, messages), `/app/work/assignments` and
`/app/work/assignment?id=` (what comes next, decline before the introduction, the requester's name and address after it). Menu
item "Work" for engineers and technicians; notices about jobs, responses and assignments open their page. No new dependency.

**Decided while building:** every job listed or opened counts against a daily quota and a missing one as probing (ADR-053), so
these two answers are kept for 12 minutes and never asked for in the background; "Look for new jobs" asks again. The job list
does not say which jobs were answered, so the website compares it with the newest 50 responses; for an older one the API
refuses the second response. The message thread and the "end" form are now shared by both sides (`components/app`).

**Waits for W8:** "not taken", completion report, feedback. **Waits for the owner:** the sentence about introductions being free
and without a limit "during the trial", on the assignments page.

| Check | Result |
|---|---|
| `eslint src tests`, `tsc --noEmit`, `npm test` | clean, **98 passed** |
| `npm run build` | succeeded, 46 pages with CSP |
| `npx playwright test`, the three screens at the same time, two workers each | **666 passed**, 9 skipped by design, 0 failed |
| `npm run test:live` with `LIVE_API_PORT=4010` and a build for that port | **34 passed** (2 new) |
| `npm run lhci` (4 public pages × 3) | every assertion passed. One of the three runs of `/for-hospitals` was slow (performance 0.67, LCP 5.3 s; the other two 1.00), like `/faq` in the run for W6. Cause not found |
| `npm audit --omit=dev --audit-level=high` | 0 vulnerabilities |
| Before the commit, 2026-12-30 | `format:check`, `eslint src tests`, `npm run typecheck` clean; `npm test` **98 passed**. The build, browser, live and Lighthouse runs were not repeated: only a blank line and documents changed |
| Not done | manual screen-reader pass; the introduction against the real backend, which needs the coordinator's admin app (the browser tests use a prepared answer) |

## W6 — Jobs, requester side (2026-12-28)

**Built:** `/app/jobs` (list, by status and by who posted), `/app/jobs/new`, `/app/jobs/view?id=` (progress, responses, who was
chosen, details, photos, history, edit, cancel, take the choice back) and `/app/jobs/response?id=&response=` (charge, profile,
written questions, choose). The same screens serve an organization (`?org=`, menu item "Jobs") and a verified engineer's own
requests (`?as=professional`, menu item "Requests"). A machine has "Post a job for this machine", its service history links to
the jobs, notices about jobs open them, and the organization's overview starts with "Post a job". No new dependency.

**Decided while building:** responses are asked for every minute and messages every 20 seconds (the API has no push); an
engineer's name shows only once the API sends it, after the introduction (ADR-058); the photo panel is shared with equipment.

**Waits for W8:** closing a job with its outcome, "not taken", feedback. Until then a job after the introduction can only be
cancelled here. **Waits for the owner:** the DOTMEDIXA phone number (Q4); the page says that our coordinator introduces both
sides by phone and shows the job reference, without a number.

| Check | Result |
|---|---|
| `eslint src tests`, `tsc --noEmit`, `format:check`, `npm test` | clean, **85 passed** |
| `npx playwright test`, Android and desktop | 402 passed, 5 skipped by design, 5 failed: one outdated menu count (two screens, corrected) and three account tests that ran out of time. All passed when repeated; one other start-up timeout (`/app/security`, Android) passed 5 of 5 repeats |
| `npx playwright test`, iPhone | **202 passed**, 4 skipped by design |
| `npm run test:live` with `LIVE_API_PORT=4010` | **32 passed**, before the last fix to the typed brand, which has its own browser test |
| `npm run lhci`; `npm audit --omit=dev --audit-level=high` | every assertion passed; 0 vulnerabilities |
| Not done | manual screen-reader pass; the introduction itself, which needs the coordinator's admin app |

### W6 — Full run before the pull request (2026-12-29)

No code changed. The build and every suite were run again on the finished branch.

| Check | Result |
|---|---|
| `eslint src tests`, `npm run typecheck`, `format:check`, `npm test` | clean, **85 passed** |
| `npm run build` | succeeded, 40 pages with CSP |
| `npx playwright test`, the three screens at the same time, two workers each | **607 passed**, 9 skipped by design, 2 failed: the accessibility checks of `/app/account` and `/app/security` on the iPhone ran out of time. Repeated five times each with fewer browsers: 10 of 10 passed |
| `npm run test:live` with `LIVE_API_PORT=4010` and a build for that port | **32 passed**, now with the last fix to the typed brand |
| `npm run lhci` (4 public pages × 3) | first run failed: `/faq` performance 0.90–0.93 (budget 0.95), with a speed index of up to 7.7 s and a blocking time of up to 417 ms. Run again on the same build: every assertion passed, `/faq` 0.98–1.00, though one speed index was still 4.4 s. Cause not found |
| `npm audit --omit=dev --audit-level=high` | 0 vulnerabilities |
| Not done | manual screen-reader pass; the introduction itself, which needs the coordinator's admin app |

## W5, part 2 — Equipment (2026-12-28)

**Built:** with `?org=` in the address, `/app/equipment` (the register, by state and kind of machine), `/app/equipment/new` and
`/app/equipment/machine?id=` (details, edit, up to five photos, take out of use with a reason, service history). A tab beside
the organization's other pages. No new dependency.

**Also:** a person who already belongs to 10 organizations is told so when they add another one; a live test covers one person
who is an engineer and the admin of several organizations.

**Found and fixed (part 1, and the professional profile of W4):** coming back to the browser tab reads the data again, and an
open form then sent the new `version`, so its save overwrote a change made by someone else meanwhile. Forms now keep the
version they were opened with, and the API refuses such a save. An organization test forces the case.

**Decided while building:** a changed machine is sent without its kind and brand when these did not change, because the API
refuses one that staff took out of the catalogue since; jobs in the history get links with W6.

**Needs data:** the kinds of machine come from `npm run db:seed-catalog` in the backend. Until staff add brands, the brand is a text box.

**Recorded run (2026-12-28, Windows 11):**

| Check | Result |
|---|---|
| `format:check`, `eslint src tests`, `tsc --noEmit` | clean |
| `npm test` | 8 files, **83 passed** |
| `npm run build` | succeeded, 36 pages with CSP |
| `npx playwright test`, all files on three screens, run in parts | **522 passed**, 9 skipped by design, 0 failed |
| `npm run test:live` with `LIVE_API_PORT=4010` and a build for that port (4000 was in use) | 27 passed, 1 failed: the new equipment test used the list on the page before. After the test was corrected it passed 3 times in each browser |
| `npm run lhci` (4 public pages × 3) | every assertion passed; performance 0.99–1.00, LCP 0.91–2.12 s, TBT 35–68 ms, CLS 0 |
| `npm audit --omit=dev --audit-level=high` | 0 vulnerabilities |
| Not done | manual screen-reader pass; a filled service history against the real backend (needs jobs, W6); a catalogue brand against the real backend (none are seeded) |

### W5 — Workspaces, and invitations answered in the app (2026-12-28)

Owner request. **Needs the backend branch `feat/in-app-invitations` (ADR-084), which must be merged and deployed first.**

**Built:** a workspace with its own menu and overview for the personal account, the engineer or technician, and each
organization (UI brief §10); "Accept and join" on the home page; "Valid for" (1, 3, 7, 14 or 30 days) when inviting; a bell with
the unread count; notices for the invited person and for the admin when it is answered, which lead to the right page.

**Found and fixed while testing:** the switcher was outside the page's landmarks and, open on a phone, covered the menu.

| Check | Result |
|---|---|
| `eslint src tests`, `tsc --noEmit`, `format:check`, `npm test` | clean, **83 passed** |
| `npx playwright test`, all files on three screens, run in parts | **540 passed**, 9 skipped by design; first run of the changed areas: 9 failed (the two faults above, and outdated tests), then all passed |
| `npm run test:live` with `LIVE_API_PORT=4010` | 26 passed, 2 failed (the engineer journey: an extra `?as=professional` in the address). After the fix it was run again with the roles journey: 4 passed; the other journeys were not repeated |
| `npm run lhci` | every assertion passed; performance at least 0.96, LCP at most 2.2 s, CLS 0 |
| `npm audit --omit=dev --audit-level=high` | 0 vulnerabilities |
| Not done | manual screen-reader pass; delivery of a real invitation email |

### W5 — An invitation valid until a chosen date (2026-12-28)

Owner request. "Valid for" has a last choice, "Choose a date…", which opens a date box: from tomorrow up to 30 days ahead (the
limit of the API, ADR-084), counted by the calendar in India.

| Check | Result |
|---|---|
| `eslint src tests`, `tsc --noEmit`, `npm test` | clean, **85 passed** |
| `npx playwright test organization` (three screens) | 73 passed, 2 desktop page checks ran out of time; repeated three times each: all passed |
| `npm run test:live -- organization` (port 4010) | **2 passed**; the other suites were not repeated, as only this form changed |

### W5 — Clearer invitations (2026-12-28)

An invitation with a typing mistake in the address looked as if it had been sent to the right person. The message after sending
now shows the address in bold, asks whether it is right and says what to do. The own address is refused on the page with its
reason; the API already refused it.

| Check | Result |
|---|---|
| `eslint src tests`, `tsc --noEmit`, `npm test` | clean, **83 passed** |
| `npx playwright test organization` (three screens) | **66 passed** |
| `npm run test:live -- organization` (port 4010) | **2 passed**; the other suites were not repeated, as only this form changed |

## W5, part 1 — Organizations (2026-12-28)

**Built:** `/app/organization/new` (create, with a warning about a possible double), and with `?org=` in the address
`/app/organization` (details, logo), `/app/organization/team` (members, roles, designations, suspend, let in again, remove,
invitations, leave) and `/app/organization/verification` (ask, note, status, reasons, earlier decisions). The home page shows
the chosen organization, or offers to add one. No new dependency.

**Decided while building:** the pages hang under the home page, as in W4; what a member is offered follows the
`permissions` of `GET /me/contexts`, and the API checks every request again; `Tabs` and `StatusLabel` are now shared with the
professional pages.

**Recorded run (2026-12-28, Windows 11):**

| Check | Result |
|---|---|
| `format:check`, `eslint src tests scripts`, `npm run typecheck` | clean |
| `npm test` | 8 files, **83 passed** |
| `npm run build` | succeeded, 33 pages with CSP |
| `npx playwright test`, all files on three screens, run in parts | **483 passed**, 9 skipped by design. 4 of these failed at first, all on the iPhone screen with several browsers running: 2 organization pages (then the whole file passed alone, 19 of 19), the two-factor set-up and the home page's accessibility check (then 5 of 5 each) |
| `npm run test:live` (Chromium and iPhone WebKit, real backend), in two parts | **24 passed** (2 new) |
| `npm run lhci` (4 public pages × 3) | every assertion passed; performance 0.99–1.00, LCP 0.91–2.13 s, TBT 39–83 ms, CLS 0 |
| `npm audit --omit=dev --audit-level=high` | 0 vulnerabilities |
| Not done | manual screen-reader pass; a decision by staff in the live tests (those screens use prepared answers) |

## W4 — Professional profile and verification (2026-12-25)

**Built:** `/app/professional` (create, see and edit the profile; add or remove a kind of work) and
`/app/professional/verification` (identity and each kind of work: status, documents, note, send, take back, the reason of a
refusal, correct and send again, renewal in the last 30 days, earlier decisions). The home page offers the profile to people
without one and shows its state under `?as=professional`. No new dependency.

**Decided while building:** the pages hang under the home page, so the navigation keeps its four entries on phones; a
document is uploaded as soon as it is chosen; the website waits 3 minutes for an upload instead of 30 seconds, for slow connections (the
backend itself ends a request after 30 seconds, `REQUEST_TIMEOUT_SECONDS`, so this helps only where the proxy in front of it
collects the upload first: to be checked with a slow connection on staging); forms
import Zod from `src/lib/forms/zod.ts` (ESLint checks it), because a form without the setting there broke our CSP rule.

**Needs data:** the lists in the forms come from the backend: `npm run db:seed-catalog` and
`npm run db:seed-document-types` once per database. No brands are seeded; staff add them, and the question is hidden until then.

**Decided by the owner (2026-12-25):** the end date of a document is optional, for certificates that never expire (backend
ADR-083, branch `fix/optional-document-expiry`; merge the backend first). The form says so, refuses a half-typed date, and
the list shows "no end date given".

**Recorded run (2026-12-25, Windows 11, Node 24.21.0):**

| Check | Result |
|---|---|
| `prettier`, `eslint src tests scripts`, `tsc --noEmit` | clean |
| `npm test` | 8 files, **83 passed** |
| `npm run build` | succeeded, 29 pages with CSP |
| `npx playwright test` (phone and desktop together, then iPhone) | **425 passed** (284 + 141), 9 skipped by design, 1 failed: all its checks passed, but the browser did not close in time; that test then passed 10 times in a row |
| `npm run test:live` (Chromium and iPhone WebKit, real backend) | **22 passed** |
| `npm run lhci` (4 public pages × 3) | every assertion passed |
| `npm audit --omit=dev --audit-level=high` | 0 vulnerabilities |
| After the optional end date: `npx playwright test professional` (three browsers) and the live professional journey | **30 passed**, **2 passed**; the other suites were not repeated, as only these screens changed |
| Not done | manual screen-reader pass; a decision by staff in the live tests (the screens of a decision use prepared answers) |

## W3 — Account and contexts (2026-12-25)

**Built:** the app's navigation with the unread count; `/app` (waiting invitations, "Where you work", account status);
`/app/account` (photo, name, email address, mobile number); `/app/security` (password, two-factor sign-in with recovery codes,
devices, sign out everywhere); `/app/notifications`; `/invitations` and `/confirm-email-change` for the emailed links.
New dependencies: `@tanstack/react-query` (design D8, §15) and `qrcode.react`, for the QR code of the two-factor set-up (approved
by the owner 2026-12-25; wide screens only, because a phone cannot scan itself). Radix is still not needed: questions are asked in place.

**Decided while building:** the choice under "Where you work" is in the address (`?org=`, `?as=professional`) and is
remembered at the API; DOTMEDIXA team contexts are left out, they belong to the admin app. An invitation is accepted only with
its emailed link, because that link proves the address. Notifications do not link anywhere until their screens exist.

**Needs the backend branch `fix/invitation-link`:** the email linked to `/invitations/<id>`, which a static site cannot serve;
it is now `/invitations?id=<id>&token=…`.

**Found while building (from W2, fixed):** leaving a page in the moment its session was renewed lost the new cookie, and the next
page said "We could not reach DOTMEDIXA". Sign-in calls now outlive the page (`keepalive`), and a superseded refresh waits half a
second before its second try. A live test forces the case; it failed in both browsers before the fix.

**Not here:** the deletion request (the backend does not have it yet).

**Recorded run (2026-12-25, Windows 11, Node 24.21.0):**

| Check | Result |
|---|---|
| `format:check`, `lint`, `tsc --noEmit` | clean (lint: 8 warnings, only in the local git-ignored `.wrangler/` cache) |
| `npm test` | 8 files, **83 passed** |
| `npm run build` | succeeded, 27 pages with CSP; also with the production settings, without the test token in the output |
| `npx playwright test` (prepared API answers; phone and desktop together, then iPhone with two at a time) | **396 passed** (265 + 131), 0 failed, 9 skipped by design; sign-in and account again after the session fix: **117 passed** |
| `npm run test:live` (Chromium and iPhone WebKit, real backend, in-memory database) | **20 passed**, 0 failed, on the final build. The two runs before it had 1 failure each: a test mistake, and the lost session below |
| `npm run lhci` (4 public pages × 3) | every assertion passed; performance 0.96–1.00, LCP 0.91–1.60 s, TBT 44–105 ms |
| Backend, branch `fix/invitation-link`: format, lint, types, all tests | clean, **880 passed** |
| `npm audit --omit=dev --audit-level=high` | 0 vulnerabilities |
| Not done | manual screen-reader pass; photos from the real S3 bucket |

## W2 — Sign-in (2026-12-25)

**Built:** `/register`, `/login` (with two-factor code or recovery code), `/verify-email`, `/forgot-password`,
`/reset-password`, and `/app` with the terms gate, the account's details and sign-out. API types generated from the backend
(`npm run api:types`). Session rules C1–C3 and C10 in `src/lib/session/session.ts`. "Sign in" in the header and phone menu.
How the page groups are kept apart: design §11.1. Dependencies: those of design §15; TanStack Query and Radix wait for W3.

**Decided while building:** no account set-up page (the backend sends that link to the admin app); confirming an email change
moves to W3; Trusted Types stay off (design §11); the email address is confirmed with a button, because some mail systems
open links by themselves and the link works once.

**Found while building:**

- **Backend, fixed 2026-12-25** (`medixa-backend`, branch `fix/password-reset-link`): `resetPassword` used the emailed link up
  before it checked the password, so a refused password cost the person their link. The page needs that fix.
- Zod tries `eval` when it loads, which our CSP blocks and reports: `jitless` is on.
- Default values in the forms erased what was typed before the page was ready: removed, with a test.

**Recorded run (2026-12-25, Windows 11, Node 24.21.0):**

| Check | Result |
|---|---|
| `format:check`, `lint`, `tsc --noEmit` | clean (lint: 8 warnings, only in the local git-ignored `.wrangler/` cache) |
| `npm test` | 7 files, **71 passed**, 0 failed |
| `npm run build` | succeeded, 22 pages with CSP; also with the production settings, without the test token in the output |
| `npx playwright test tests/e2e/sign-in.spec.ts` (three screens, prepared API answers) | **60 passed**, 0 failed, on the final build |
| `npx playwright test home motion navigation pages site-files` | **279 passed**, 0 failed, 9 skipped by design; run before a last spacing change to the sign-in layout, which these pages do not use |
| `npm run test:live` (Chromium and iPhone WebKit, real backend, in-memory database) | **12 passed**, 0 failed, on the final build. Earlier runs failed: a build without the captcha value, test mistakes, the two form problems above, and timeouts when run beside the other browser tests |
| `npm run lhci` (4 public pages × 3; before the same spacing change) | every assertion passed; performance 0.99–1.00, all other categories 1.00; LCP 0.91–2.19 s (one of three runs on `/` was over 2.0 s), CLS 0, TBT 44–69 ms, JavaScript 149 KB |
| Turnstile with Cloudflare's public test key, Chromium | token received and sent; no CSP violation |
| `npm audit --omit=dev --audit-level=high` | 0 vulnerabilities |
| Not done | manual screen-reader pass (NVDA, TalkBack, design §10); a real Turnstile key on the real domain |

### W2 — CI on GitHub failed, fixed (2026-12-25)

CI sets `NEXT_PUBLIC_CAPTCHA_TEST_TOKEN`, and the unit tests set the live API address: together `src/config.ts` refuses them,
so 15 tests failed there and none locally. `vitest.config.ts` now gives the unit tests their own fixed settings. In a clean
copy with CI's settings: fast checks, build, production build and Lighthouse passed; browser tests 336 passed, 6 on a second
try, 3 failed with six browsers at once (WebKit crashed); the iPhone and motion tests passed again with two at a time.

### W2 — New look of the sign-in pages and the app page (2026-12-25)

Owner request; brief and specification: `03-ui-brief.md` §9. A blue brand panel beside the form on wide screens, steps that
move in, a drawn tick on success, a clear message when the security check cannot load, and an app page with the band of the
public inner pages, "Your details" and "Account status". CSS only, no new dependency. No public page file changed.

| Check | Result |
|---|---|
| `prettier --check`, `eslint src tests scripts`, `tsc --noEmit` | clean |
| `npm test` | 7 files, **71 passed** |
| `npx playwright test tests/e2e/sign-in.spec.ts` (three screens; two new tests: panel and picture, motion) | **66 passed** |
| `npx playwright test home motion navigation pages site-files` | **279 passed**, 9 skipped by design |
| `npm run test:live -- --workers=2` | **12 passed**. Four runs before it had 5, 8, 2 and 1 failures: single answers of the test backend took up to 25 s, because the disk stalled (drive C 98 % full). In the clean run the slowest took 2.6 s. The tests now run two at a time, wait longer, and keep their database in `test-results-live/`, emptied at every start |
| `npm run lhci` (4 public pages × 3) | every assertion passed; performance 0.91–1.00 (best of three 1.00 on each page), all other categories 1.00; LCP 0.91–1.60 s, CLS 0, TBT 41–66 ms, JavaScript 149 KB |
| Not done | manual screen-reader pass; the real Turnstile widget on an allowed address |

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

# medixa-website — Frontend Design

Status: **Proposed, built slice by slice** (2026-12-22). The owner asked to go ahead: W0 is built on the recommended
answers to Q1, Q2 and Q10; W1 on Q4–Q9 as recommended, Q11 (DOTMEDIXA) and GSAP for motion (D7). Still open: Q3
(real photos) · Repository: `medixa-website` · API: `medixa-backend`

This document is the plan for the public website and the signed-in web app used by hospitals, diagnostic centres,
engineers and technicians. The admin app (`medixa-admin`) is a separate repository with its own design later.
Each slice follows the owner's answers in §16; a slice that depends on an open question waits for it.

---

## 0. Working brief

This is the brief the work follows. It was written before the design, in the roles of a senior architect, senior
frontend developer, project manager and SEO lead.

> Build the Medixa website as a professional engineering team would: a fast, accessible, mobile-first website that
> explains the service honestly and ranks for the searches hospitals and engineers in Pune and Mumbai actually make,
> plus a signed-in app that lets them do every Phase 1 task the API supports.
>
> **Rules.** Follow the backend's decided contracts (authentication, privacy, scope) to the letter: the frontend never
> decides access, never shows what the API does not return, and never builds Phase 2/3 features. Choose boring,
> well-supported tools; add a dependency only when it removes real work, and write down why. Every screen works first
> on a 360 px phone, on a slow network, with a keyboard and a screen reader, and with motion turned off. Animation
> explains or guides. It is never decoration that costs speed. No invented statistics, testimonials, client logos or
> reviews. Every slice ships with tests, a recorded run and updated docs. No vibe-coding: small readable files, clear
> names, one way of doing each thing.
>
> **Done means:** requirement met, API contract respected, responsive from 360 px up, WCAG 2.2 AA, performance budget
> met in a recorded Lighthouse run, tests pass in a recorded run, docs updated.

## 1. Purpose and scope

| Part | Who | What |
|---|---|---|
| **Public website** | Everyone, search engines | Explains Medixa to hospitals and to engineers, how it works, trust and verification, FAQ, contact, legal pages. Statically built, indexed |
| **Web app** (`/app`, signed in) | Hospital and centre staff, engineers, technicians | Every Phase 1 flow of the API outside `/admin/**`: account, organizations, equipment, jobs, responses, thread, selection, close-out, verification, connects, notifications. Client-rendered, never indexed |

**Out of scope (Phase 1 rules, CLAUDE.md rule 3 and business requirements §4):** no payment, plan, subscription or
upgrade screen (organizations must never see a payment screen, BR-14); no public job list, public price list or
public ratings; no chat (the job thread is written and asynchronous, BR-38); no WhatsApp; no vendor pages; nobody's
phone number on the website (BR-40).

## 2. Contracts the frontend must follow

These are already decided in the backend documents. The frontend implements them and does not change them.

| # | Rule | Source |
|---|---|---|
| C1 | The access token lives **only in memory** (never `localStorage`, `sessionStorage` or a cookie) | auth doc §2, §7 |
| C2 | On app load, `POST /auth/refresh` gets an access token from the `medixa_rt` cookie. Refresh about 1 minute before expiry or on 401 `TOKEN_EXPIRED`; retry once on `REFRESH_SUPERSEDED` | auth doc §7 |
| C3 | `credentials: 'include'` **only** on `/auth/*`; those calls also send `X-Medixa-Client: website`. Every other call sends `Authorization: Bearer` | auth doc §4.4, §7 |
| C4 | Signed-in pages are **rendered in the browser** (OD-43) | auth doc §7 |
| C5 | The site is served from `dotmedixa.com` (staging `staging.dotmedixa.com`), **never** from `*.pages.dev`: the refresh cookie is `SameSite=Strict` | auth doc §4.4, deployment §2.1 |
| C6 | Strict Content-Security-Policy: **no `unsafe-inline` scripts**, `frame-ancestors 'none'`, Trusted Types where supported | security doc 03 §9 |
| C7 | `Referrer-Policy: no-referrer` on pages with a token in the URL (email verification, password reset, account set-up, email-change confirmation) | security doc 03 §9 |
| C8 | No third-party scripts on signed-in pages, except the Turnstile widget on auth forms | security doc 03 §9 |
| C9 | `robots.txt` disallows the app paths; signed-in pages send `noindex` | security doc 03 §9 |
| C10 | Terms gate: `user.termsAcceptanceRequired`, `GET /terms` and 403 `TERMS_ACCEPTANCE_REQUIRED` drive a terms screen. The version is never hard-coded | auth doc §5.9 |
| C11 | Show only what the API returns. Privacy (phone numbers, hospital identity, documents) is enforced by the API serializers; the frontend never works around a missing field | API standards §8 |
| C12 | Working context comes from the URL namespace (`/organizations/:orgId`, `/professional`, `/me`); the app keeps the chosen context in its URL and calls `POST /me/active-context` to remember it | identity doc, CLAUDE.md rule 5 |

## 3. Key decisions

| # | Decision | Why | Rejected |
|---|---|---|---|
| D1 | **Next.js 16 (App Router), React 19, TypeScript strict, static export** (`output: 'export'`) | Next.js is the approved frontend (system architecture §1). Public pages are pre-built HTML (best for speed and SEO); the app is client-rendered anyway (C4), so no server is needed. Free hosting, nothing to patch at runtime | Server rendering on Cloudflare Workers (OpenNext): needs a runtime, and a nonce-based CSP would force every page to be rendered per request, with no benefit for us |
| D2 | **Hosting: Cloudflare Pages** with custom domains `dotmedixa.com` and `staging.dotmedixa.com` (ADR-080) | Free, unlimited static requests, supports the `_headers` and `_redirects` files we need, same account as our DNS. Cloudflare Workers Static Assets is an equivalent fallback (same files, also free). **2026-12-23: the fallback is used**, because the project was created as a Worker; settings in `wrangler.jsonc`. GitHub Actions publishes `main` after every check has passed (owner, 2026-12-23), because Cloudflare's own Git builds did not publish our pushes. **2026-12-23 (owner): only a "coming soon" page (`coming-soon/`, plain HTML and CSS) is published until launch. Its "Notify me" form (owner, 2026-12-23) is the only server code: a small Worker (`worker/notify.ts`) that saves addresses in Cloudflare KV; it is removed at launch** | Vercel Hobby (no commercial use) |
| D3 | **Records are addressed by query parameter**, for example `/app/jobs/view?id=…` | A static export must know every path at build time. Query parameters keep one pre-built page per screen with no server rewrite rules | Rewrite rules per dynamic path (more moving parts, easy to break) |
| D4 | **Hash-based CSP:** after `next build`, a small script (`scripts/csp.ts`) computes the SHA-256 of each inline script in each exported page and inserts that page's `<meta http-equiv="Content-Security-Policy">` as the first element of `<head>`. Headers that a meta tag cannot carry (`frame-ancestors`, HSTS and the rest of §11) go in `public/_headers`. An end-to-end test fails on any CSP violation | Next.js adds inline scripts to every page. Nonces need a server, and SRI alone does not cover inline scripts ([Next.js CSP guide](https://nextjs.org/docs/app/guides/content-security-policy)). Hashes keep the site static **and** satisfy C6. The test catches a Next.js upgrade that changes its inline scripts | `'unsafe-inline'` for scripts (breaks C6) |
| D5 | **Tailwind CSS 4**, with design tokens as CSS variables in one file (`src/styles/tokens.css`) | Zero runtime, small CSS, consistent spacing and colour. The brand colours are applied in one place | CSS-in-JS (runtime cost); a ready-made theme (template look) |
| D6 | **Radix primitives** (`radix-ui`), unstyled, with our own styles, for dialog, menu, tabs, accordion, popover and select — **in the app slices (W2 onwards)**. The public site (W1) needs none: the phone menu is a native `<dialog>` and the FAQ uses native `<details>`, which give the same keyboard and screen-reader behaviour with no JavaScript library | Correct keyboard, focus and screen-reader behaviour, which is hard to get right by hand. Unstyled, so the site does not look like every template | A full component kit (generic look, larger) |
| D7 | **GSAP 3 with ScrollTrigger** for scroll animation (owner's choice, 2026-12-22; replaces Motion). One client component (`components/motion/ScrollMotion.tsx`) animates elements marked with data attributes. **GSAP is downloaded only after the first scroll, touch or key press** (dynamic import), so it is never part of the first load. **CSS** for the hero entrance, hover, focus, the menu and the FAQ | The owner asked for GSAP. Its licence (Standard "No Charge" licence, effective 30 April 2025, [gsap.com/standard-license](https://gsap.com/standard-license)) allows commercial use, including ScrollTrigger and the formerly paid plugins, with no fee clause for charging end users; it only forbids building tools that compete with Webflow's visual animation builder. Size: about 45 KB compressed, kept out of the first load by the deferred import | Motion (the earlier plan); scroll-hijacking libraries such as Lenis or ScrollSmoother (hurt accessibility and responsiveness) |
| D8 | **API types generated from the backend's OpenAPI document** (`openapi-typescript`, from `/api-docs/openapi.json` in development; `npm run api:types`, without the staff endpoints), **`openapi-fetch`** as the HTTP client, **TanStack Query** for server state (added with the first lists, W3) | A backend change shows up as a type error, not a production bug. One small client with one middleware for auth (C1–C3). Query handles caching, retries and cursor lists | A hand-written client with hand-written types (drifts from the API) |
| D9 | **Forms: React Hook Form + Zod.** Client rules only for quick feedback; the server's `VALIDATION_ERROR` details are mapped onto the same fields | Accessible forms without re-rendering on each key press; one schema style shared with the backend team's habits | Formik (slower, less maintained) |
| D10 | **No global state library.** A session provider (token, user, active context) plus TanStack Query | The app's state is server data and one session | Redux or Zustand (not needed) |
| D11 | **Icons: Phosphor** (per-icon imports). **Fonts: `next/font`**, self-hosted at build | Consistent, distinctive icon set, only the icons used are shipped. Fonts never load from Google at runtime (privacy, speed, CSP) | Icon fonts; runtime Google Fonts |
| D12 | **Images:** pre-sized AVIF/WebP files in the repository, served through `next/image` with `unoptimized` plus explicit `width`, `height` and `sizes` | A static export has no image server; pre-sized files give the same result with no runtime | A paid image service |
| D13 | **Tests:** Vitest + Testing Library (logic, hooks, components); Playwright on phone and desktop sizes with axe accessibility checks and the CSP check; Lighthouse CI with budgets (§9) | The same test runner family as the backend; real-browser tests where the risk is (auth, forms, layout) | Visual-diff tools (maintenance cost at this stage) |

## 4. Public website: pages and SEO

### 4.1 Pages

| Path | Purpose | Main search intent (draft, owner to confirm) |
|---|---|---|
| `/` | What DOTMEDIXA is, the two audiences, how it works in six steps, what we do and do not do, cities, top questions, call to action | "medical equipment service Pune / Mumbai" |
| `/for-hospitals` | Post a job, get quotes from verified engineers, keep a machine register and service history; free for hospitals | "CT scan machine repair Pune", "MRI service engineer Mumbai" |
| `/for-engineers` | Find imaging service work, respond with your charge, get verified, keep your history; free at launch | "biomedical engineer work Pune", "freelance MRI engineer" |
| `/how-it-works` | The job flow in detail: post, respond, written questions, selection, introduction call, close-out | — |
| `/verification` | How Medixa verifies engineers and organizations (trust) | — |
| `/faq` | Honest answers: fees, who does the work, privacy, phone numbers, cities | Long-tail questions |
| `/cities`, `/cities/<city>` | Where we work. One page per launching or live city, generated from `src/content/cities.ts`; planned cities are listed on `/cities` without a page. **A city page is `noindex` and out of the sitemap until it has real local content** (Q6) | "imaging equipment service Pune" |
| `/about` | Medis Group LLP, mission, launch cities | Brand |
| `/contact` | `support@dotmedixa.com`, contact form only if the owner wants one (§16) | Brand |
| `/terms`, `/privacy` | Legal texts (OD-23). **Not published until legal approves**; until then they show "coming soon" and are `noindex` | — |
| `/security` + `/.well-known/security.txt` | How to report a security problem (`security@dotmedixa.com`) | — |
| `404` | Helpful not-found page | — |

The FAQ answers come from the business rules (for example: Medixa does not do the work and does not take payment;
the hospital pays the engineer directly; nobody's phone number is shown; launch cities are Pune and Mumbai).

### 4.2 SEO plan

- **Technical:** pre-built HTML for every public page; one `<h1>` and a logical heading order; a unique `<title>` and
  description per page through the Next.js Metadata API; canonical URLs on `https://dotmedixa.com` (`www` redirects to
  the bare domain through a Cloudflare redirect rule: the `_redirects` file matches paths, not host names); `sitemap.xml` and `robots.txt` generated at build; app paths disallowed and `noindex` (C9).
- **Structured data (JSON-LD):** `Organization` and `WebSite` on the home page, `Service` on the two audience pages,
  `FAQPage` on the FAQ, `BreadcrumbList` on inner pages. Only facts that are true.
- **Sharing:** Open Graph and Twitter cards with a 1200 × 630 image per page, made once as static files.
- **Speed is SEO:** Core Web Vitals inside the "good" range (§9).
- **Content:** written for people first, in plain English; Indian spelling and the ₹ symbol where money is mentioned.
  Local relevance (Pune, Mumbai) in the text, not keyword stuffing.
- **Launch tasks:** verify the domain in Google Search Console and Bing Webmaster Tools by DNS record (no script on the
  site), submit the sitemap.
- **Honesty rule:** no invented numbers ("500+ engineers"), testimonials, hospital logos or star ratings. Proof is
  added only when it is real and the owner approves it.

## 5. Web app: screens

Each screen calls only the endpoints listed in `docs/api/02-endpoint-inventory.md`. Every app page is `noindex`.

| Area | Screens | Key endpoints |
|---|---|---|
| **Auth** (`/login`, `/register`, …) | Register (Turnstile), sign in, two-factor step, verify email, resend, forgot and reset password, confirm email change (W3). Account set-up is a page of the admin app | `/auth/**` |
| **Terms gate** | Shown whenever the API asks for it (C10) | `GET /terms`, `POST /me/terms-acceptance` |
| **Home** (`/app`) | One workspace per role, each with its own menu and first page (owner, 2026-12-28; UI brief §10): personal account (`/app`), engineer or technician (`?as=professional`), each organization (`?org=`). A switcher in the menu, a bell with the unread count in the header | `GET /me`, `GET /me/contexts`, `POST /me/active-context` |
| **Account** | Profile and photo, email and phone change, password, two-factor (set up, recovery codes, turn off), signed-in devices, sign out everywhere, deletion request | `/me/**`, `/auth/**` (the deletion request waits for the backend, which does not have it yet) |
| **Notifications, invitations** | List, mark read, open what it is about; accept or decline an invitation on the home page or from the emailed link | `/me/notifications/**`, `/me/invitations/**` |
| **Organization** (`?org=`) | Create organization; profile and logo; members and roles; invitations; request verification and see the decision | `/organizations/**` |
| **Equipment** | Register list, add and edit, photos, decommission, service history | `/organizations/:orgId/equipment/**` |
| **Jobs (requester)** | Post, list, detail with photos and history, edit, cancel; responses and the written thread; select and withdraw; assignment, not-taken, close with outcome, private feedback. The same screens serve an engineer's own helper or specialist requests | `/organizations/:orgId/jobs/**`, `/professional/requests/**` |
| **Professional profile** | Create profile, capabilities, verification records with document upload, submit, withdraw, resubmit | `/professional/profile`, `/professional/capabilities/**`, `/professional/verification-records/**` |
| **Work (professional)** | Job feed with filters (city, category, type, urgency) under the daily quotas; job detail; respond with availability and charge; my responses and their threads; assignments: decline, not-taken, completion report, feedback; connects balance and history | `/professional/jobs/**`, `/professional/responses/**`, `/professional/assignments/**`, `/professional/connects/**` |

**Where the Medixa phone number appears:** after selection the requester (and the professional) are told to call the
Medixa number (BR-43). Whether that number is also on public pages is question Q4.

## 6. Folder structure

```
medixa-website/
├── docs/                         design, decisions, testing notes (this file)
├── public/                       static files copied as they are
│   ├── _headers                  security headers for Cloudflare (§11)
│   ├── .well-known/security.txt
│   ├── brand/                    logo SVGs copied from the brand package (§7.1)
│   ├── images/                   pre-sized AVIF/WebP (D12)
│   └── og/                       social sharing images
├── scripts/
│   ├── csp.ts                    adds the hash-based CSP to each exported page (D4)
│   └── api-types.ts              regenerates src/lib/api/schema.d.ts from the backend
├── src/
│   ├── app/
│   │   ├── (marketing)/          public pages, shared header and footer, no app code
│   │   │   ├── page.tsx          /
│   │   │   ├── for-hospitals/ for-engineers/ how-it-works/ verification/
│   │   │   ├── faq/ about/ contact/ terms/ privacy/ security/
│   │   │   └── layout.tsx
│   │   ├── (auth)/               login, register, verify-email, reset-password, …
│   │   ├── app/                  signed-in app: providers live only here
│   │   │   ├── layout.tsx        session, query client, context switcher, noindex
│   │   │   ├── page.tsx          home
│   │   │   ├── account/ notifications/ organization/ equipment/ jobs/ professional/ work/
│   │   ├── layout.tsx            html, fonts, skip link
│   │   ├── not-found.tsx
│   │   ├── sitemap.ts
│   │   └── robots.ts
│   ├── components/
│   │   ├── ui/                   design-system pieces: Button, Field, Dialog, Tabs, Badge, Skeleton, …
│   │   ├── marketing/            Hero, StepFlow, AudienceSplit, FaqList, CallToAction
│   │   └── motion/               ScrollMotion: GSAP, loaded on the first interaction (D7)
│   ├── features/                 one folder per app area: its hooks, forms and screens
│   │   ├── auth/  account/  organizations/  equipment/  jobs/  responses/
│   │   ├── verification/  work/  connects/  notifications/
│   ├── lib/
│   │   ├── api/                  client.ts (openapi-fetch + auth middleware), schema.d.ts (generated), errors.ts
│   │   ├── session/              token store in memory, refresh timer, SessionProvider
│   │   ├── seo/                  metadata helpers, JSON-LD builders
│   │   └── format/               dates (IST), money (₹), relative time
│   ├── content/                  public-page copy and FAQ as typed data, reviewed by the owner
│   └── styles/
│       ├── tokens.css            colours, type, spacing, radii, shadows, motion durations
│       └── globals.css           Tailwind entry, base styles
├── tests/
│   ├── unit/                     Vitest
│   └── e2e/                      Playwright: journeys, accessibility, CSP, responsive checks
├── .github/workflows/ci.yml
├── lighthouserc.json             budgets (§9)
├── next.config.ts  tsconfig.json  eslint.config.mjs  .prettierrc  vitest.config.ts  playwright.config.ts
├── .env.example                  NEXT_PUBLIC_API_URL, NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_TURNSTILE_SITE_KEY
├── CLAUDE.md                     the rules of this repository
└── README.md
```

Rules: a `features/<area>` folder never imports another area's internals (only its exported hooks); `components/ui`
holds no business logic; no catch-all `utils` folder; configuration only from one typed `src/config.ts` reading
`NEXT_PUBLIC_*` variables (the same rule as the backend's `config`).

## 7. Visual direction: a site that does not look generated

The concrete look and motion of the public site (sections, blueprint grid, scroll story, motion table) are in
`03-ui-brief.md` (2026-12-22).

| Do | Avoid |
|---|---|
| A clear grid with deliberate asymmetry; generous white space; content-led layouts | Everything centred in identical card grids |
| Real photographs of imaging rooms, machines and engineers at work (the owner's own, or licensed) | AI illustrations, 3D blobs, stock "smiling people with laptops" |
| A restrained palette from the brand: one primary, one accent, warm neutrals; colour used to guide | Purple-to-blue gradients, glassmorphism, neon glows |
| A strong type scale in the brand face (Montserrat, §7.1), with clear contrast between heading and text weights, fluid sizes with `clamp()` | Default system look, tiny grey text |
| Specific, plain copy: "Post a CT fault. Verified engineers reply with their charge." | "Revolutionising healthcare with AI-powered synergy" |
| Icons with one weight and size system | Mixed icon styles, emoji as icons |
| Detail in small things: focus rings, underlines, dividers, numbered steps | Heavy shadows and rounded "bubbly" cards everywhere |

### 7.1 Brand (received 2026-12-22: `DOTMEDIXA_Logo_Package`, prepared 2 December 2026)

| Name | Hex | Role on the website |
|---|---|---|
| Medical Blue | `#005B96` | **Primary**: buttons, links, focus, brand sections (white text on it) |
| Premium Red | `#CE202A` | **Accent**: small highlights only (rules under headings, step numbers, the "DOT" in the logo). Never large buttons, so it is not mistaken for an error. Also the danger colour, always with an icon and words |
| Clinical White | `#FFFFFF` | Page background |
| Clinical Grey | `#F4F6F8` | Alternate section background, cards |
| Engineering Silver | `#D9DEE4` | Dividers and decorative borders only |
| Precision Charcoal | `#2A333E` | Body text, dark sections (white text on it), footer |

**Contrast (WCAG, computed 2026-12-22):** blue on white 7.15:1, red on white 5.43:1, charcoal on white 12.79:1, white
on blue 7.15:1, white on charcoal 12.79:1: all pass AA for normal text. **Blue on charcoal 1.79:1 and red on charcoal
2.35:1 fail**, so dark sections use white text only. **Silver on white is 1.35:1**: fine for dividers, but form-field
borders and other controls need 3:1, so they use a darker neutral derived from charcoal. Every derived tint is checked
by a unit test.

**Typeface:** Montserrat (brand guideline), self-hosted through `next/font`, weights 400, 500, 600 and 700 only.
Headings 600/700, body 400 at 16 px minimum with a line height of 1.6 (Montserrat is wide, so line lengths are kept to
about 65 characters).

**Logo rules from the package:** header uses the horizontal lockup without tagline (at least 100 px wide), footer the
horizontal lockup with tagline (at least 190 px; below that the version without tagline), favicon and app icon the D
emblem. Full colour on white or light grey; white reverse on blue, charcoal or dark photos; clear space of about 17 %
of the emblem height; never recoloured, stretched or given effects. Logos are served as `<img>` SVG files with fixed
width and height (no layout shift); the files are used exactly as supplied.

**Issues found in the package, handled in the website:**

| Issue | Handling |
|---|---|
| The description in `site.webmanifest` and `HEAD-snippet.html` says "MRI systems and advanced diagnostic imaging solutions", which describes selling equipment. Medixa connects hospitals with verified service engineers and sells nothing (vendors are Phase 3) | The website writes its own accurate description; the snippet is not copied |
| `safari-pinned-tab.svg` is the full-colour emblem; Safari's mask icon must be one colour, and current Safari uses the normal favicon anyway | Not used |
| `HEAD-snippet.html` links several favicon sizes that browsers do not need | Only `favicon.ico`, a 32 px and 192 px PNG, the Apple touch icon and the manifest are used |
| The package is 15 MB of print and social files | Kept out of the repository (`.gitignore`); only the web files are copied into `public/brand/` |
| **Brand name:** the logo says **DOTMEDIXA**; the backend, its emails (`EMAIL_FROM_NAME`) and the documents said **Medixa** | Q11, decided 2026-12-22: **DOTMEDIXA** for everything users see |

**Still needed:** real photos of machines, imaging rooms and engineers (Q3).

**Design tokens** (`tokens.css`): colour roles (not raw colours), with `surface`, `text`, `muted`, `primary`, `accent`,
`success`, `warning`, `danger`, `focus`, each checked for at least 4.5:1 contrast; spacing on a 4 px scale; radii 4/8/12;
three elevation levels; motion durations 150/250/400 ms with one easing curve.

## 8. Motion: what moves and why

| Pattern | Where | Rule |
|---|---|---|
| **Reveal**: fade and 12 px rise as a section enters the view, once | Public page sections | Text is in the HTML and visible to search engines; only opacity and transform animate |
| **Stagger**: children appear one after another | The five-step "how it works", audience cards | At most about 400 ms in total |
| **Step flow**: a line fills and the active step highlights as you scroll | Home, `/how-it-works`, city pages | GSAP ScrollTrigger (`data-progress`, `data-step`); the heading column is sticky on desktop; on phones it becomes a simple vertical list |
| **Layout and presence**: menus, dialogs, accordions, toasts open and close smoothly | Everywhere | 150 to 250 ms |
| **Loading**: skeletons in the shape of the coming content; a small progress line for slow actions | App | No full-screen spinner or splash screen; nothing delays the first paint |
| **Micro-feedback**: button press, success tick, copied state | Forms | CSS where possible |

Every animation is turned off when the user prefers reduced motion: GSAP is then never downloaded, and a CSS media
query stops the CSS animations. Only `transform` and `opacity` are animated (no layout jank). Content is complete and
visible without JavaScript; only elements still below the screen are faded before they enter, and with opacity only
(never `visibility: hidden`), so screen readers can reach every heading before it is revealed. Browser tests check all
of this (`tests/e2e/motion.spec.ts`).

## 9. Responsiveness and performance

**Mobile first.** Styles start at 360 px; breakpoints at 640, 768, 1024 and 1280 px. Touch targets at least 44 × 44 px;
form inputs at 16 px text (no zoom on iOS); safe-area insets respected; tables become stacked cards below 768 px; the
app uses a bottom-friendly layout on phones (main actions within thumb reach). Playwright runs every journey at
360 × 800 (Android), 390 × 844 (iPhone) and 1280 × 800.

**Budget** (checked by Lighthouse CI in mobile mode on every pull request; public pages):

| Measure | Target |
|---|---|
| Largest Contentful Paint | ≤ 2.0 s (Google's "good" threshold is 2.5 s) |
| Cumulative Layout Shift | ≤ 0.05 (good: 0.1) |
| Total Blocking Time (lab stand-in for INP; good INP is ≤ 200 ms) | ≤ 200 ms |
| Lighthouse performance / accessibility / best practices / SEO | ≥ 95 / 100 / 100 / 100 |
| First-load JavaScript, public page | **≤ 160 KB transferred** (`lighthouserc.json`). Measured in W0 (2026-12-22): 145 KB, the Next.js 16 and React 19 baseline with no app code. Never raised without a written reason |
| Third-party requests on public pages | 0 in CI. In production, only Cloudflare Web Analytics (Q5) once its token is set |

**How:** static HTML; no app code, query client or API client on public pages (route groups, §6); fonts self-hosted
with `display: swap` and size-matched fallbacks; the hero image preloaded with explicit size; every other image lazy;
GSAP loaded on the first interaction (D7); Phosphor icons imported one by one; long app lists paged with the API's cursors;
immutable caching for hashed assets in `_headers`.

## 10. Accessibility

WCAG 2.2 level AA: semantic HTML first; a skip link; visible focus; labels and error messages tied to fields
(`aria-describedby`); errors announced; colour never the only signal; dialogs and menus from Radix (D6); zoom to 200 %
without loss; reduced motion respected (§8). axe runs in every Playwright journey; a manual keyboard and screen-reader
pass (NVDA, TalkBack) closes each app slice.

## 11. Security

- **CSP** per page (D4), roughly: `default-src 'self'; script-src 'self' 'sha256-…' [https://challenges.cloudflare.com
  on auth pages]; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: <API host>; connect-src 'self' <API
  host>; frame-src https://challenges.cloudflare.com; base-uri 'none'; form-action 'self'; object-src 'none'`.
  `style-src` allows inline styles because React and GSAP set style attributes; **scripts never run inline without
  a hash**. The app slices add the S3 file host to `img-src` (signed links to photos) when they first show a photo.
  The meta tag is placed right after `<meta charset>`, before any script, so it covers every script on the page. **Trusted Types: tested in slice W2 (2026-12-25) and left off, a known gap.** Next.js 16.5's own loader sets script addresses and
  `innerHTML` directly, so moving between pages breaks with `require-trusted-types-for 'script'`. Try again after a Next.js upgrade.
- **`_headers`:** `frame-ancestors 'none'` (as a header CSP), `Strict-Transport-Security`, `X-Content-Type-Options:
  nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` (and `no-referrer` on the token pages, C7),
  `Permissions-Policy` (camera, microphone and geolocation off), `Cross-Origin-Opener-Policy: same-origin`.
- **Tokens and sessions:** C1–C3; sign-out clears memory and query cache; a tab that receives `TOKEN_INVALID` or a
  failed refresh returns to the login page.
- **Uploads:** checked for type and size in the browser for quick feedback only; the server's checks are the real
  ones.
- **Dependencies:** lockfile committed; `npm audit` and gitleaks in CI (as in the backend); Dependabot.

### 11.1 Three groups of pages (W2, 2026-12-25)

The browser reads a page's policy only when a document loads, so the public pages, the sign-in pages and `/app` are
separate documents: links between the groups are plain links (`DocumentLink`), and a sign-in ends by opening `/app` anew.

| Group | Third-party script | Access token |
|---|---|---|
| Public pages | Cloudflare Web Analytics, once its token is set | none |
| `/login`, `/register`, `/forgot-password`, `/verify-email`, `/reset-password` | Turnstile (only pages with `data-captcha`) | never kept |
| `/confirm-email-change`, `/invitations` (W3; emailed links that need a signed-in person) | none | in memory; one refresh when the page opens |
| `/app/**` | none | in memory; one refresh when the page opens |

- **Emailed links while signed out (W3):** the page asks the person to sign in and open the link again. The token is a secret,
  so it is neither stored nor carried through the sign-in.
- **Photos (W3):** `img-src` of the `/app` pages also allows the server that stores uploads: `NEXT_PUBLIC_FILES_ORIGIN`, or
  the API itself when that is empty (local storage).

- **Turnstile:** `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. A local backend takes `NEXT_PUBLIC_CAPTCHA_TEST_TOKEN` instead, refused
  for any API that is not on localhost. With neither, the forms say that they are not available.
- **Tabs:** a sign-in or sign-out in one tab makes the others start again, so none keeps showing another account.
- **No answer from the API** is never treated as signed out, and a sign-out that did not reach the API is not claimed.

## 12. Errors, loading and empty states

- One `errors.ts` maps the API's documented error codes to friendly messages, for example: `VALIDATION_ERROR` (field
  messages), `RATE_LIMITED` and `QUOTA_EXCEEDED` (try later, with the time when given), `CONTACT_DETAILS_NOT_ALLOWED`
  (remove phone numbers or emails from the text), `TERMS_ACCEPTANCE_REQUIRED` (terms screen), `MFA_REQUIRED`,
  `NOT_FOUND` (this item does not exist or is not yours). Unknown codes show a generic message with the
  `X-Request-Id`, so support can find it in the logs.
- Every list has a designed empty state that says what to do next; every action has a pending state; an offline
  banner when the browser loses the network.

## 13. Quality gates (every pull request)

`npm run typecheck` · `npm run lint` · `npm run format:check` · `npm test` · `npm run build` (includes the CSP step) ·
`npm run test:e2e` · Lighthouse CI · `npm audit --omit=dev --audit-level=high` · gitleaks. Results are recorded in the
status document, including failures and skips (the same rule as the backend).

## 14. Delivery plan (slices)

Each slice is one branch with its tests and docs, merged only when the owner asks.

| Slice | Content | Done when |
|---|---|---|
| **W0. Foundation** | Repository, tooling, CI, tokens, root layout, header and footer, CSP step, `_headers`, Lighthouse CI. The Cloudflare Pages project is connected once the GitHub repository exists | A holding page passes every gate and the CSP test |
| **W1. Public website** | All pages of §4.1, motion, SEO (metadata, sitemap, robots, JSON-LD, OG images), copy drafted for the owner's review | Lighthouse budget met at 360 px; owner approves copy and look |
| **W2. Sign-in** | Register (Turnstile), login, two-factor, email verification, password reset, session refresh, terms gate, sign-out. Not here: account set-up, because the backend sends that link to the admin app (`ADMIN_URL`); confirming an email change, which comes with the change itself in W3 | Journeys pass against the local backend; Trusted Types decided |
| **W3. Account and contexts** | App shell, context switcher, account settings, two-factor management, devices, notifications, invitations, confirming an email change | Journeys pass against the local backend |
| **W4. Professional profile and verification** | Profile, capabilities, verification records and uploads | Journey passes against the local backend; the review itself belongs to the admin app |
| **W5. Organizations and equipment** | Create organization, members, invitations, verification request, equipment register, photos, service history. Built in two parts: organizations, then equipment | A hospital can create its organization, invite a colleague, request verification and register a machine, all against the local backend |
| **W6. Jobs (requester side)** | Post, list, detail, edit, cancel, photos, responses, thread, selection (organization and individual requests) | A hospital can post a job and pick a responder |
| **W7. Work (professional side)** | Feed, job detail, respond, my responses, threads, assignments, connects | A full job flow works end to end locally |
| **W8. Close-out** | Not-taken, completion report, close with outcome, feedback | — |
| **W9. Release readiness** | Full accessibility pass, content review, performance review, staging deployment | Ready for UAT (M9 slice F) |

**The AWS server** (backend M9 slice C) is created around W7, when a full job flow works locally and the business
needs a shared place to try it. W0–W1 can go live on Cloudflare Pages earlier, as a public "coming soon" site with
the real content, at no cost.

## 15. Dependencies

| Package | Version (2026-12-22) | Kind | Why |
|---|---|---|---|
| `next` | 16.5 | runtime | D1 |
| `react`, `react-dom` | 19.3 | runtime | D1 |
| `tailwindcss` (+ `@tailwindcss/postcss`) | 4.3 | build | D5 |
| `radix-ui` | 1.9 | runtime (app slices) | D6 |
| `gsap` | 3.15 | runtime (public pages, deferred) | D7 |
| `@tanstack/react-query` | 5.108 | runtime (app only) | D8 |
| `openapi-fetch` | 0.17 | runtime (app only) | D8 |
| `react-hook-form`, `@hookform/resolvers`, `zod` | 7.94, 7.0, 4.6 | runtime (app only) | D9 |
| `@phosphor-icons/react` | 2.1 | runtime | D11 |
| `@marsidev/react-turnstile` | 1.7 | runtime (auth pages) | Turnstile widget (OD-46); small wrapper, avoids hand-written script loading |
| `qrcode.react` | 4.2 | runtime (app only) | QR code for two-factor set-up, drawn in the browser so that the key goes to no other service. No dependencies of its own. Approved by the owner 2026-12-25 |
| `clsx` | 2.1 | runtime | Conditional class names |
| `openapi-typescript` | 7.13 | dev, through `npx` | D8. Not installed: it does not accept TypeScript 6 yet |
| `vitest`, `@testing-library/react`, `@playwright/test`, `@axe-core/playwright`, `@lhci/cli` | 5.1, 16.3, 1.66, 4.14, 0.18 | dev | D13 |
| `typescript`, `eslint` (+ `eslint-config-next`), `prettier` | current | dev | Quality gates |

**Deliberately not added:** a component kit, a CSS-in-JS library, a global state library, smooth-scroll
libraries, an analytics SDK, a date library (the built-in `Intl` API formats dates and ₹), a carousel.
Versions are pinned at slice W0 to the latest patch of these lines.

## 16. Questions for the owner

| # | Question | Recommendation |
|---|---|---|
| Q1 | Approve the stack and approach in §3 (static export, hash-based CSP, Tailwind, Radix, generated API types; GSAP for motion since 2026-12-22)? | **Yes**, as written |
| Q2 | Host the website on **Cloudflare Pages** with `dotmedixa.com` and `staging.dotmedixa.com` (as ADR-080 already says)? | **Yes**. Workers Static Assets is the fallback, with the same files |
| Q3 | Brand colours, logo and font: **received 2026-12-22** (§7.1). Still needed: **real photos**. W1 uses branded line-drawing placeholders; each photo slot is one entry in `src/content/media.ts`. Are there photos of machines, engineers or your team that we may use? | Real photos give the most trust; licensed stock only as a stop-gap |
| Q4 | Should the **Medixa phone number** appear on public pages, or only inside the app after an engineer is selected? (Who answers it is still open.) | **Decided 2026-12-22 by the owner: as recommended.** The public site shows email addresses only. Recommendation was: **Only inside the app**, after selection. The public site gives `support@dotmedixa.com` |
| Q5 | **Analytics:** none at launch, or Cloudflare Web Analytics (free, no cookies) on public pages only? | **Decided 2026-12-22 by the owner: as recommended.** Built in W1: set `NEXT_PUBLIC_CF_ANALYTICS_TOKEN` in Cloudflare Pages to switch it on; the CSP then allows its two origins on public pages only. Recommendation was: **Cloudflare Web Analytics on public pages only**; never on app pages (C8) |
| Q6 | **City pages** (`/pune`, `/mumbai`) for local search? | **Decided 2026-12-22 by the owner: as recommended.** Pages live at `/cities/<city>` so the site can grow across India (owner: "we want to work all over India, starting with Pune and Mumbai"); each stays `noindex` until the owner supplies real local details (`localDetails` in `src/content/cities.ts`). Recommendation was: **Yes, only with real local content** (areas served, the kinds of machines). Thin pages hurt SEO |
| Q7 | **Language:** English only in Phase 1? | **Decided 2026-12-22 by the owner: as recommended.** Recommendation was: **Yes**; Marathi and Hindi later if users ask |
| Q8 | **Copy:** I draft all public text from the business rules, and you review and approve it before it goes live. No invented numbers or testimonials? | **Decided 2026-12-22 by the owner: as recommended.** The W1 copy is drafted and waits for the owner's review. Recommendation was: **Yes** |
| Q9 | Contact page: email address only, or also a contact form? (A form needs a backend endpoint, which does not exist yet.) | **Decided 2026-12-22 by the owner: as recommended.** Recommendation was: **Email only** in Phase 1 |
| Q10 | Create a new **private GitHub repository `medixa-website`**, same git flow as the backend (feature branches pushed by me, merged on your request)? | **Yes** |
| Q11 | **Which name do users see**: "DOTMEDIXA" (the logo), "Medixa" (the backend, the emails from `no-reply@dotmedixa.com`, all documents), or "DOTMEDIXA" in the logo with "Medixa" in running text? | **Decided 2026-12-22 by the owner: DOTMEDIXA, everywhere users look.** The backend's emails, notices, sender name and authenticator label changed with it (`medixa-backend` branch `feat/brand-dotmedixa`); code and internal documents keep "Medixa" |

---

*Research used for this design (2026-12-22): package versions from the npm registry; the Next.js CSP guide on nonces,
static pages and SRI; Cloudflare's static-assets documentation (`_headers` and `_redirects` support, free static
requests, 100 header rules, 20,000 files per deployment); Motion's bundle-size guide; Google's Core Web Vitals
thresholds (LCP 2.5 s, INP 200 ms, CLS 0.1); a scan of how imaging service is offered in India today (mostly single-vendor
listings on directory sites), which supports a clear, trust-first message.*

# medixa-website

The public website and the web app for hospitals, diagnostic centres and service engineers, built on the Medixa API
(`medixa-backend`). Static Next.js export hosted on Cloudflare (Workers Static Assets). Design: `docs/01-frontend-design.md`.

## Requirements

- Node.js 24 (`.nvmrc`)
- For browser tests: `npx playwright install chromium webkit` (once)
- For Lighthouse: Google Chrome installed

## Getting started

```sh
npm ci
cp .env.example .env.local   # local addresses of this site and the API
npm run dev                  # http://localhost:3000
```

## Checks

Run all of these before pushing; CI runs the same set (`.github/workflows/ci.yml`).

| Command | What it does |
|---|---|
| `npm run format:check` | Prettier |
| `npm run lint` | ESLint (Next.js rules, Core Web Vitals, TypeScript) |
| `npm run typecheck` | Route types and `tsc --noEmit` |
| `npm test` | Unit tests (Vitest): CSP builder, colour contrast, configuration |
| `npm run build` | Static export to `out/`, then the Windows prefetch fix and the per-page Content-Security-Policy |
| `npm run test:e2e` | Browser tests (Playwright) at 360 px Android, 390 px iPhone (WebKit) and 1280 px desktop: accessibility (axe), CSP violations, failed requests, overflow, SEO tags, site files |
| `npm run lhci` | Lighthouse CI (mobile) with the performance budget in `lighthouserc.json` |

`npm run serve` serves the built site at http://localhost:4173, as Cloudflare Pages would (without `_headers`).

## Configuration

Only through `src/config.ts`. Variables (all public, never secret):

| Variable | Local | Production |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | `https://dotmedixa.com` |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000` | `https://api.dotmedixa.com` |

## Deployment

A push to `main` is published by GitHub Actions (job `deploy` in `.github/workflows/ci.yml`) when every check has passed.
It needs two repository secrets: `CLOUDFLARE_API_TOKEN` (template "Edit Cloudflare Workers") and `CLOUDFLARE_ACCOUNT_ID`.
Keep Cloudflare's own Git builds disconnected. Pushes that change only `docs/` publish nothing.

**Now (2026-12-23): only the "coming soon" page in `coming-soon/` is published.** The website is still built and tested,
but it is not online. To launch it, change the two values named in `wrangler.jsonc` and merge into `main`.

At launch, `out/` is served (settings: `wrangler.jsonc`) on `dotmedixa.com` (staging `staging.dotmedixa.com`). The
site must never be used from `*.workers.dev` addresses: the sign-in cookie only works on the real domain (design §2,
C5). Security headers: `public/_headers`.

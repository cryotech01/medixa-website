# CLAUDE.md — medixa-website

Permanent rules for anyone (human or Claude Code) working in this repository. The backend's rules
(`../medixa-backend/CLAUDE.md`) apply too wherever they concern the whole platform: scope, privacy, security,
open decisions, testing honesty and git.

## Current state

Slice **W0 (foundation)** done and merged into `main` 2026-12-22. Slice **W1 (public website)** built on
`feat/w1-public-site`: copy waits for the owner's review (Q8), photos are placeholders (Q3). Design:
`docs/01-frontend-design.md`. Slice **W2 (sign-in)** merged 2026-12-25. Slice **W3 (account
and contexts)** merged 2026-12-25. Slice **W4 (professional profile and verification)** merged.
Slice **W5 (organizations and equipment)** merged 2026-12-28. Slice **W6 (jobs, requester side)** merged
into `main` (pull request 6). Slice **W7 (work, professional side)** merged into
`main` (pull request 7). Slice **W8 (close-out)** built on `feat/w8-close-out` 2026-12-30. UI brief (look and motion): `docs/03-ui-brief.md`. Content changes (cities, photos, text): `docs/02-content-guide.md`. Status and recorded
test runs: `docs/PROJECT_STATUS.md`.

## Non-negotiable rules

1. **Design first.** Follow `docs/01-frontend-design.md`. A new dependency, a change of approach or a new kind of page
   needs a written reason and the owner's approval, recorded in that document.
2. **The API decides.** The website never decides who may see or do what. It shows only what the API returns and
   follows the contracts in design §2 (token in memory only, refresh cookie only on `/auth/*`, terms gate, no phone
   numbers). Business rules come from the backend's `docs/requirements`; do not invent or change them.
3. **Phase 1 only.** No payment, plan or upgrade screens, no public job list, prices or ratings, no chat, no WhatsApp,
   no vendor pages (design §1).
4. **Security.** No inline script without its hash (the build adds the policy, `scripts/csp.ts`); no third-party
   script on signed-in pages except Turnstile on auth forms; signed-in pages are `noindex`; nothing secret in
   `NEXT_PUBLIC_*` variables. Configuration is read only through `src/config.ts`.
5. **Mobile first and accessible.** Every screen works at 360 px wide, by keyboard, with a screen reader and with
   reduced motion. WCAG 2.2 AA. Touch targets at least 44 px.
6. **Performance budget.** The Lighthouse budgets in `lighthouserc.json` are never relaxed without a written reason.
   Public pages load no app code.
7. **Brand.** Colours, logo and font only as in design §7.1; components use colour roles from
   `src/styles/tokens.css`, never raw hex values. The logo files are used exactly as supplied.
8. **Honest content.** No invented numbers, testimonials, logos or reviews. Public copy is approved by the owner.
9. **Simplicity.** Small readable components; no abstraction before a second real use; no catch-all `utils` folder;
   one feature area never imports another's internals.
10. **Testing.** Every slice ships with tests. **Never claim tests passed without running them**; record the commands
    and results, including failures and skips, in `docs/PROJECT_STATUS.md`.
11. **Git.** Feature branches (`feat/w1-public-site`, `fix/...`, `docs/...`), focused commits, review the diff before
    committing, never commit `.env*` (except `.env.example`) or the owner's brand package.

## Commands

`npm run dev` · `npm run build` (static export + Windows fix + CSP) · `npm run serve` (serves `out/` on port 4173) ·
`npm run lint` · `npm run typecheck` · `npm run format:check` · `npm test` · `npm run test:e2e` (after a build) ·
`npm run test:live` (sign-in against the real backend, after a build) · `npm run api:types` (backend running) ·
`npm run lhci` (after a build). Details in `README.md`.

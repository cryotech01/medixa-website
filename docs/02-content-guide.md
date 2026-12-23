# medixa-website — Content guide

How to change what the public website says and shows. Every change goes through a branch, the tests and a review,
like code. Text must stay true to the business rules (`medixa-backend/docs/requirements/01-business-requirements.md`):
no invented numbers, testimonials, hospital logos, ratings or prices (design §4.2).

## Where the content lives

| What | File |
|---|---|
| Name, emails, equipment categories, job types, navigation | `src/content/site.ts` |
| Cities | `src/content/cities.ts` |
| The six job steps (home, how it works, city pages) | `src/content/steps.ts` |
| Questions and answers (FAQ page, home, audience pages, FAQ structured data) | `src/content/faq.ts` |
| Photos | `src/content/media.ts` and `public/images/` |
| Page-specific text | the page itself, `src/app/(marketing)/<page>/page.tsx` |

## Add a city

DOTMEDIXA starts in Pune and Mumbai and grows across India. A city is one entry in `src/content/cities.ts`:

```ts
{
  slug: 'nagpur',                 // the address: /cities/nagpur
  name: 'Nagpur',
  state: 'Maharashtra',
  status: 'planned',              // 'planned', then 'launching', then 'live'
  backendCode: 'NAGPUR',          // required for launching and live cities
  summary: 'Hospitals and diagnostic centres in Nagpur post imaging faults; ...',
  localDetails: [],               // real local facts from the owner
},
```

| Status | What the website does |
|---|---|
| `planned` | Listed under "Coming next" on `/cities`. No page of its own |
| `launching` / `live` | Gets its page `/cities/<slug>`, a card on the home page and `/cities`, a footer link, and structured data |

Before a city becomes `launching`, it must exist in the backend's city list (`medixa-backend/src/config/constants.ts`),
or hospitals and engineers there cannot use the platform. That is a backend change with its own review.

**Search engines (design Q6).** A city page is published but marked `noindex`, and left out of the sitemap, until
`localDetails` has real local content. Good local details are facts only the owner can give, for example: the areas
the coordinator covers, how quickly engineers there usually respond once that is measured, the kinds of centres
already registered. Once the list has entries, the page shows a "DOTMEDIXA in <city>" section and becomes indexable
automatically.

## Replace a placeholder photo

The site shows branded line drawings until the real photos arrive. Each slot is one entry in `src/content/media.ts`:
`hospitals` (an imaging room or machine), `engineers` (an engineer at work), `verification` (documents being checked),
`about` (the team or office).

The home page picture (`heroPicture` in the same file) is different: a **wide 16:9** picture with the machine on the
right and a quiet left third (it fades into the blue), saved four times: 960 px and 1672 px wide, each as **AVIF and
WebP** (older iPhones cannot open AVIF), the largest under 100 KB. Phones get the small one; the speed budget needs it. What it may show, and a prompt for making
one: `03-ui-brief.md` §8.

1. Make a web-sized copy: **1600 × 1200 px (4:3)**, **AVIF or WebP**, **under 200 KB**. The 4:3 shape matters: the
   frame keeps it, so the layout never moves.
2. Put it in `public/images/`, for example `public/images/imaging-room.avif`.
3. In `media.ts`, change the slot: `src: '/images/imaging-room.avif'`, `width: 1600`, `height: 1200`, and an `alt`
   that says what the photo shows in a few words ("A CT scanner in a diagnostic centre").
4. Only use photos we own or have a licence for, and none showing patients or readable patient data.

## Change text

- Shared facts (cities, emails, equipment, job types, steps, questions): edit the file in `src/content/`. The change
  appears everywhere that fact is used.
- A sentence on one page: edit that page's file.
- Page titles and descriptions for search: `pageMetadata({ title, description, path })` at the top of each page. Keep
  descriptions between about 120 and 160 characters.

## Analytics

Cloudflare Web Analytics (design Q5, no cookies) is off until its token is set. In the deploy job of `.github/workflows/ci.yml`, set
`NEXT_PUBLIC_CF_ANALYTICS_TOKEN` to the 32-character token from Web Analytics and redeploy. The beacon is then added to
public pages only, and the CSP allows its two origins on those pages only. Do **not** turn on Cloudflare's automatic
injection: the CSP would block it.

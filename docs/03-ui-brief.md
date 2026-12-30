# medixa-website — UI brief (visual refresh of W1)

Written 2026-12-22 as the working prompt for the visual refresh the owner asked for: "make it professional, animated
and attractive". It sits under `01-frontend-design.md` (which still governs) and adds the concrete visual and motion
decisions. Anything here that conflicts with the design document loses.

---

## 1. The prompt

> You are the senior product designer and senior frontend engineer of DOTMEDIXA, a platform where hospitals and
> diagnostic centres in India post faults on imaging machines (CT, MRI, X-ray and more) and verified service engineers
> reply with their availability and charge. Phase 1 starts in Pune and Mumbai and will grow across India.
>
> Refresh the public website so that a hospital's biomedical head and a freelance MRI engineer both feel, within five
> seconds, that this is a **serious, trustworthy, engineering-grade service**, not a template and not an AI-generated
> page. Make it **visibly alive**: the page should show how the product works through motion, not decorate itself with
> it.
>
> Work inside these limits, which are not negotiable:
>
> 1. **Brand.** Medical Blue `#005B96`, Premium Red `#CE202A` as a sparing accent, Precision Charcoal `#2A333E`,
>    Clinical Grey `#F4F6F8`, Engineering Silver `#D9DEE4` for lines, Montserrat. No new hues; tints of the brand blue
>    are allowed for surfaces. Text on charcoal is white only.
> 2. **Honesty.** No invented numbers, logos, testimonials, ratings, prices or people. Every product screen drawn on
>    the page is labelled as an example and shows only what the platform really does.
> 3. **Speed.** Lighthouse mobile 95+ performance and 100 in the other three categories; LCP ≤ 2.0 s; CLS ≤ 0.05;
>    first-load JavaScript ≤ 160 KB. GSAP stays out of the first load. The main heading is never hidden or delayed.
> 4. **Accessibility.** WCAG 2.2 AA: contrast, focus, keyboard, screen readers. Nothing loops forever on its own
>    (WCAG 2.2.2): loops stop after a few cycles. Reduced motion turns every animation off. Decorative mock-ups are
>    hidden from screen readers; the real content is always in the HTML.
> 5. **Mobile first.** Design at 360 px first. Nothing scrolls sideways. Touch targets ≥ 44 px.
> 6. **Simplicity.** No new dependency. Reuse the components that exist. One idea per section.

## 2. Visual direction

| Theme | How it shows up |
|---|---|
| **Engineering precision** | A fine blueprint grid behind the hero and the dark bands, fading out at the edges; numbered steps; thin silver rules; monospace-like spacing in labels |
| **Imaging** | A slow "scan line" sweeping across the hero mock-up a few times, then stopping, like a CT gantry pass |
| **Calm confidence** | Large type with tight leading, generous white space, few colours, real hierarchy: eyebrow, heading, red rule, lead |
| **Rhythm** | Sections alternate white, soft blue tint, white, charcoal, so the long home page reads as chapters |
| **The product is the picture** | Until real photos exist, the strongest images are the product itself: HTML mock-ups of a job, responses, the introduction call |

Avoid: gradients between hues, glass effects, glowing shadows, 3D blobs, emoji, stock illustration of people,
everything-centred layouts, identical card grids repeated down the page.

## 3. Sections of the home page

| # | Section | Background | Content and motion |
|---|---|---|---|
| 1 | **Hero** (**replaced 2026-12-23, see §8**; the text here is the earlier version) | Deep Medical Blue band (one hue, lighter at the top) with the blueprint grid; white text (7.15:1) | Status pill whose dot pulses three times. Static white heading in three lines on desktop. Lead, a white primary button and an outlined one, three trust ticks under a thin rule. Right: an example job screen as the hospital sees it (details, a four-stage progress line that draws itself, two responses that pop in, a scan line passing three times) with two floating notes, "New response" and "Your name stays hidden" (tablet and desktop; phones show the screen only). Fits in one desktop screen |
| 2 | **Equipment** | Clinical Grey band | "Imaging equipment we cover" and the categories as chips that rise in one after another |
| 3 | **Two audiences** | White | Two large cards with a coloured top rule (blue for hospitals, charcoal for engineers), icon, four points, link. Lift on hover |
| 4 | **How it works** (scroll story) | Soft blue tint | Left: the six steps; the line fills and the current step lights up as you scroll. Right (desktop, sticky): a phone-sized product screen that changes with the active step: post form → alert → responses → chosen → introduction call → closed job. Phones show the steps only |
| 5 | **Trust** | Charcoal with blueprint grid | "Clear about what we do, and what we do not." Two columns, white text, blue ticks and red crosses |
| 6 | **Cities** | White | City cards with a pin; the "More of India next" card |
| 7 | **Questions** | Clinical Grey | Four questions, link to all |
| 8 | **Call to action** | Charcoal with grid | Large statement, email button, link |

Inner pages get the same hero treatment (grid, pill), the same section rhythm, and the scroll story on
`/how-it-works`.

## 4. Motion system

| Motion | Tool | When | Duration | Notes |
|---|---|---|---|---|
| ~~Hero entrance (pill, underline, card, responses, chip)~~ removed 2026-12-23, §8 | CSS | On load | 0.6 s each, staggered to about 1.6 s | Heading itself is static (LCP) |
| ~~Scan line~~ removed, §8 | CSS | On load | 2.4 s × 3, then stops | Decorative, aria-hidden |
| ~~Status dot pulse~~ removed, §8 | CSS | On load | 1.6 s × 3 | Stops (WCAG 2.2.2) |
| Section reveal, stagger | GSAP ScrollTrigger | When the element enters | 0.5–0.6 s | Opacity and transform only; content below the screen only |
| Step line fill, active step | GSAP ScrollTrigger | While scrolling | scrubbed | Existing |
| Story screen change | GSAP sets `data-active`; CSS cross-fades | When a step becomes active | 0.35 s | Screen 1 shown without JavaScript |
| Card lift, button arrow | CSS | Hover, focus | 0.15–0.25 s | |
| Parallax | GSAP | Desktop only | scrubbed | Hero card drifts up slightly; photos |
| Header shadow | GSAP | After 8 px of scroll | 0.25 s | Existing |

All of it is off with `prefers-reduced-motion: reduce` (CSS media query; GSAP never loads).

## 5. Acceptance criteria

- Looks deliberate and finished at 360, 390, 768, 1024 and 1280 px (screenshots reviewed).
- All existing browser tests pass; new tests cover the scroll story (screen changes with the step; first screen shown
  without JavaScript; mock-ups hidden from screen readers) and that hero loops stop.
- Lighthouse budgets unchanged and met on four pages.
- Token contrast test extended for every new colour pair.
- No new dependency; no change to content facts.

## 6. Addendum (2026-12-22): two-level header and marquee

Owner request: "use the marquee in the website, also try the small navbar, double navbar".

### 6.1 The prompt

> Add two things that make the site feel more like an established platform, without breaking any limit in §1:
>
> 1. **A two-level header.** A slim **top bar** above the main navigation, in Precision Charcoal with white text: on
>    the left, where we work (a pin, "Pune · Mumbai · more cities soon", linking to `/cities`); on the right, the
>    company links that the main bar has no room for (About, Verification, Security) and the support email. It scrolls
>    away; the **main bar** below it (logo, five main links, "Contact us", menu button) stays sticky. On phones the top
>    bar shows the cities line only, since the menu already holds the other links.
> 2. **A marquee** of the imaging equipment we cover (CT, MRI, X-ray, ...) in the band under the hero, gliding
>    slowly from right to left and fading out at both edges. Not the obsolete `<marquee>` element (non-standard,
>    cannot be paused or styled reliably): a CSS animation of two copies of the list, the second hidden from screen
>    readers, so the loop is seamless and the list is read once.
>
> Accessibility comes first, because a marquee moves forever: WCAG 2.2.2 requires that every visitor can stop it.
> **Owner's decision (2026-12-22): no pause button.** It stops while the pointer is over it; for keyboard and touch
> users the strip is focusable, so a Tab or a tap stops it and leaving it starts it again. (On an iPhone, Safari
> moves focus on only when the next tap lands on a link or button, so the strip restarts then; it stays readable
> while stopped.) With reduced motion it does
> not move at all: the list wraps as plain labels. Speed: CSS transform only, no JavaScript, no new dependency.

### 6.2 Specification

| Part | Detail |
|---|---|
| Top bar | 36 px high, charcoal, 13–14 px text, links at least 44 px tap height on touch screens (the bar grows on phones); `nav` landmark "Company"; not sticky |
| Main bar | Unchanged, still sticky with the shadow once scrolled |
| Marquee | Equipment labels as chips separated by small red dots; one full pass in about 45 s; edge fade with a mask; a focusable region named "Moving list of imaging equipment"; stops on hover, on keyboard focus and on a tap; no button (owner); reduced motion: static and wrapped |
| Tests | The top bar's links work; the marquee stops on hover, on focus and on a tap; it is read once; with reduced motion it does not move; the only endless animation on a page is the focusable marquee |

## 7. Addendum (2026-12-22): one family of pages

Owner request: "update the UI of the other pages also, make them relate to each other, use best practices".

### 7.1 The prompt

> The home page now opens on a Medical Blue band; every inner page still opens on the old white hero, so the site
> reads as two websites. Make every page part of one family, and let each page lead to the next, without inventing
> any content (§1) and without slowing the site:
>
> 1. **One hero for every page.** Inner pages open on the same Medical Blue band as the home page (gradient, soft
>    glow, engineering grid), with white breadcrumbs, a small eyebrow, the page's one `<h1>` in white, the red rule,
>    the lead and white buttons. Shorter than the home hero; pages without a photo use one column.
> 2. **One card language.** Feature points, checklists and link cards share the home page's card: white, 12 px
>    radius, a hairline border, an icon on a soft blue tile. Only cards that are links lift on hover.
> 3. **Pages that lead somewhere.** Before the closing band, every inner page ends with "Where to go next": three
>    cards to the pages a reader of this page most likely needs next (a hospital reader to how it works and
>    verification; an engineer to verification and the FAQ; and so on). Card titles and summaries are written once
>    (`src/content/pages.ts`), so a page is described the same way everywhere. This is also good internal linking
>    for search engines.
> 4. **Fill the thin pages with what we already know.** About shows the city cards under "where we are going";
>    Verification's "your documents stay private" becomes a highlighted panel.
>
> Best practices kept: semantic sections, each with a heading; one `<h1>` per page; contrast at least 4.5:1 (axe
> checks every page); 44 px touch targets; no layout shift; no new dependency; motion as in §4.

### 7.3 Revision: blue for the home page only

Owner, same day: the brand blue on every page hero "looks odd". Agreed: a strong brand colour repeated on every
page loses its weight and makes the site heavy and the same at first glance; the red rule also looks muddy on blue.
Point 1 above is replaced by:

- **Home:** keeps the bold Medical Blue band, the site's one brand moment (`BlueBand`).
- **Inner pages:** a light band, the Medical Blue tint (`primary-soft`) fading to white, with the same engineering
  grid fading out downwards and a thin (4 px) Medical Blue line along its top edge (owner); charcoal heading, blue eyebrow, the red rule, muted lead with blue links, primary and
  secondary buttons, the photo in a white frame with a shadow.
- **The family resemblance** comes from what every page shares: the grid, the layout, the type, the red rule, the
  card style, "Where to go next" and the charcoal closing band. Blue marks what matters (buttons, icons, eyebrows,
  links) instead of filling the screen.

### 7.2 Related pages

| Page | Where to go next |
|---|---|
| For hospitals | How it works · Verification · Cities |
| For engineers | Verification · How it works · FAQ |
| How it works | For hospitals · For engineers · Verification |
| Verification | For engineers · Security · FAQ |
| FAQ | How it works · Verification · Contact |
| Cities | For hospitals · For engineers · About |
| A city page | How it works · Verification · FAQ |
| About | Verification · Cities · Contact |
| Contact | FAQ · How it works · Security |
| Security | Verification · FAQ · Contact |
| Terms, Privacy | Security · FAQ · Contact |

## 8. Revision (2026-12-23): a hero with one picture

Owner request: the hero "is not looking good"; use a background picture and make it look proper, "not AI generated".

The old hero carried the usual marks of a template: a glowing gradient with a grid, a pill with a pulsing dot, a
made-up dashboard with floating cards, round tick badges. All of it is removed. The new hero:

- **One picture, one message.** On desktop the picture fills the right 66 %; Medical Blue is solid behind the text and
  slowly turns transparent across the picture, dark to light (owner). On phones the picture sits under the buttons.
- **Fine squares** (owner): thin white lines at 7 % on the blue, gone before they reach the machine or, on phones, the
  picture. Styles: `.hero-fade` and `.hero-grid` in `globals.css`.
- **Text on solid blue only** (apart from the faint squares), so contrast never depends on the picture.
- **Three facts** on a ruled line below, as plain words: no icons, no badges.
- **No animation.** The wording is unchanged.

The picture is the `heroPicture` entry in `src/content/media.ts`: a generated picture the owner made with the prompt below
(2026-12-23), saved as `public/images/hero-ct-room-*` in two widths (phones, desktop) and two formats (AVIF, and WebP for older iPhones). A real
photograph is always the first choice. A generated picture must show a room and a machine only: no people, so nobody is
presented as one of our engineers; no maker's logo; no readable screen. Prompt:

> Wide documentary photograph of a CT scanner in a clean, modern hospital imaging room in India, empty of people. The
> scanner stands right of centre, seen from the front at a slight three-quarter angle, at eye level, with the whole
> gantry and the patient table in frame. One side cover of the gantry is open for servicing, with a small neat trolley of
> hand tools beside it. The left third of the frame is a plain, evenly lit wall in shadow with nothing on it. Soft
> daylight from one side mixed with cool ceiling light, natural shadows, muted blue-grey and white colours, vinyl floor
> with faint reflections and slight signs of everyday use. Full-frame camera, 35 mm lens, f/5.6, realistic materials,
> fine natural grain, true colours, straight verticals. 16:9, at least 2400 pixels wide.
>
> Avoid: people, faces, hands, text, letters, logos, brand names, watermarks, readable screens, holograms, glowing lines,
> neon, lens flare, blue haze, 3D render, illustration, plastic look, extreme wide angle, distorted or duplicated parts.

## 9. Addendum (2026-12-25): sign-in pages and the first app page

Owner request: make the pages of slice W2 "professional and sharp looking", with animations, matching the public website;
do not touch the public website; do not over-engineer.

### 9.1 The prompt

> You are the senior product designer and senior frontend engineer of DOTMEDIXA, with twelve years of work on products that
> professionals use all day. Redesign `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password` and
> `/app`. The people are biomedical heads of hospitals and service engineers: busy, often on a phone, sometimes beside
> a machine that is down. They should feel that they never left the public website, and be done in seconds.
>
> 1. **Same family.** Sign-in pages echo the home hero: flat Medical Blue, the fine white squares, one picture. The
>    app opens like an inner page: blue tint, engineering grid, thin blue line, eyebrow, heading, red rule.
> 2. **The form comes first.** One column, one main button, nothing beside the form on phones. The picture never delays it
>    and phones do not download it.
> 3. **Motion explains.** It shows that a step changed, that something is being sent, or that it worked. It never makes
>    anyone wait: at most 0.6 s, once, opacity and transform only. Nothing bounces or shakes.
> 4. **Honest.** The panel repeats facts the public site already states. The app shows only what the API returns: no charts,
>    no invented numbers, no "coming soon" tiles.
> 5. **Limits.** Those of §1. CSS only: no GSAP here, no new dependency. Public pages do not change.

### 9.2 Specification

| Part | Detail |
|---|---|
| Sign-in layout | From 1024 px, two halves: a blue panel that stays in place (white logo, picture fading into blue, heading, three facts on ruled lines) and the form on white. Below that: header with the logo, a thin blue line, the form |
| Step | Heading, red rule, lead, form, links. A new step rises 10 px and fades in, its parts 60 ms apart |
| Fields | Sharper focus (blue border and ring), 48 px high; an error fades in under its field; codes are large and widely spaced |
| Main button | The arrow of the public site moves on hover; a small spinner while sending |
| Success | A tick that draws itself, on "Check your email", "confirmed" and "password changed" |
| App header | Logo, the person's initials and name, "Sign out". The thin blue line under it, as on inner pages |
| App navigation (W3) | One row of four under the header: Home, Notifications with a red count, Account, Security. Icon above the word on phones; a red line under the current page |
| App pages (W3) | Tinted band with the heading, then white cards with one thin border. A detail opens its form in place; a question before anything that is hard to undo appears in place too, never in a pop-up |
| App home | The greeting; waiting invitations; "Where you work" and "Account status" (email, mobile, two-factor), each status with an icon and words |
| Loading | Grey shapes of the coming page, pulsing softly while it loads |

Everything is still with `prefers-reduced-motion: reduce`.

### 9.3 The picture (owner, 2026-12-25)

The panel has its own picture, `loginPicture` in `src/content/media.ts`: a CT room generated by the owner, saved as
`public/images/login-ct-room-*` in two widths and two formats. A new one must be 4:3, at least 1448 px wide, with the machine
in the middle and nothing important at the top (logo) or the bottom (heading). The rules of §8 apply: no people, no maker's
logo, no readable screen.

## 10. Addendum (2026-12-28): a workspace for each role

Owner request: the app "looks only like form filling", everything is mixed, and engineers, hospitals and their staff need
separate screens. Brand, colours and cards stay as they are.

| Part | Detail |
|---|---|
| Workspaces | Personal account: Home, Account, Security. Engineer or technician: Overview, Work (W7: find work, responses and assignments as tabs), Requests (W6), Profile, Verification. Organization: Overview, Jobs (W6), Equipment, Team, Organization (details and verification as tabs). A menu never mixes two of them |
| Menu | From 1024 px beside the page, below that one row under the header. A red line marks the current part |
| Switcher | On top of the menu, only for people with more than one workspace. Opens in place; Escape closes it |
| Bell | In the header everywhere, with the unread count. Opening it does not leave the workspace |
| Overview | Starts with what is left to do, then cards to the parts with their real state. Admins see the set-up steps; staff members do not |
| Forms | Open when asked for ("Invite a colleague"), not on arrival |

This replaces "App navigation (W3)" and "App home" of §9.2.

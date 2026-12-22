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
| 1 | **Hero** (revised 2026-12-22 at the owner's request) | Deep Medical Blue band (one hue, lighter at the top) with the blueprint grid; white text (7.15:1) | Status pill whose dot pulses three times. Static white heading in three lines on desktop. Lead, a white primary button and an outlined one, three trust ticks under a thin rule. Right: an example job screen as the hospital sees it (details, a four-stage progress line that draws itself, two responses that pop in, a scan line passing three times) with two floating notes, "New response" and "Your name stays hidden" (tablet and desktop; phones show the screen only). Fits in one desktop screen |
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
| Hero entrance (pill, underline, card, responses, chip) | CSS | On load | 0.6 s each, staggered to about 1.6 s | Heading itself is static (LCP) |
| Scan line | CSS | On load | 2.4 s × 3, then stops | Decorative, aria-hidden |
| Status dot pulse | CSS | On load | 1.6 s × 3 | Stops (WCAG 2.2.2) |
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

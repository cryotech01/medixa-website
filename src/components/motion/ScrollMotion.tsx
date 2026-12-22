'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Scroll animation with GSAP and ScrollTrigger (design §8, D7). Pages mark elements with data attributes, and this
 * one component animates them:
 *
 * - `data-reveal`: fades in and rises 16 px when it enters the view, once.
 * - `data-reveal-stagger`: its children do the same, one after another.
 * - `data-progress`: a line that fills as its parent scrolls past (scaleY from 0 to 1).
 * - `data-step`: gets `data-active="true"` while it is in the middle of the screen.
 * - `data-step-story`: gets `data-active="<index>"` of its active step, which picks the product screen shown.
 * - `data-parallax`, `data-drift`: move slightly with the scroll, on large screens only.
 * - `data-site-header`: gets `data-scrolled="true"` once the page has scrolled.
 *
 * Rules that keep the site fast and accessible:
 * - GSAP (about 45 KB) is downloaded only after the first scroll, touch or key press, so it is never part of the
 *   first load and never delays the first paint (budget §9).
 * - The HTML is complete and visible without it. Only elements still below the screen are hidden before they
 *   animate, so nothing on screen ever flickers.
 * - Nothing runs when the visitor prefers reduced motion.
 * - Only transform and opacity change: no layout shift.
 */
type Gsap = typeof import('gsap').gsap;
type ScrollTriggerType = typeof import('gsap/ScrollTrigger').ScrollTrigger;

let loading: Promise<{ gsap: Gsap; ScrollTrigger: ScrollTriggerType }> | undefined;

function loadGsap() {
  loading ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([core, plugin]) => {
    core.gsap.registerPlugin(plugin.ScrollTrigger);
    return { gsap: core.gsap, ScrollTrigger: plugin.ScrollTrigger };
  });
  return loading;
}

const INTENT_EVENTS = ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

export function ScrollMotion() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let cancelled = false;
    let revert: (() => void) | undefined;

    const removeListeners = () => INTENT_EVENTS.forEach((name) => window.removeEventListener(name, start));
    function start() {
      removeListeners();
      void loadGsap().then(({ gsap, ScrollTrigger }) => {
        if (cancelled) return;
        const context = gsap.context(() => animatePage(gsap, ScrollTrigger));
        revert = () => context.revert();
      });
    }

    // After the first page, GSAP is already loaded: a client-side navigation sets up the new page at once.
    if (loading) start();
    else INTENT_EVENTS.forEach((name) => window.addEventListener(name, start, { once: true, passive: true }));

    return () => {
      cancelled = true;
      removeListeners();
      revert?.();
    };
  }, [pathname]);

  return null;
}

/** True while the element is still below the visible part of the page. */
function isBelowScreen(element: Element): boolean {
  return element.getBoundingClientRect().top > window.innerHeight * 0.92;
}

function animatePage(gsap: Gsap, ScrollTrigger: ScrollTriggerType) {
  const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector);
  // Opacity only, never visibility: hidden content must stay readable by screen readers before it is revealed.
  const enter = { opacity: 0, y: 16, duration: 0.6, ease: 'power2.out' };

  for (const element of all('[data-reveal]').filter(isBelowScreen)) {
    gsap.from(element, { ...enter, scrollTrigger: { trigger: element, start: 'top 88%', once: true } });
  }

  for (const group of all('[data-reveal-stagger]').filter(isBelowScreen)) {
    gsap.from(group.children, {
      ...enter,
      duration: 0.5,
      stagger: 0.08,
      scrollTrigger: { trigger: group, start: 'top 85%', once: true },
    });
  }

  for (const line of all('[data-progress]')) {
    gsap.fromTo(
      line,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: line.parentElement, start: 'top 60%', end: 'bottom 60%', scrub: 0.4 },
      },
    );
  }

  for (const step of all('[data-step]')) {
    // Inside a scroll story, the active step also chooses the product screen shown beside the steps.
    const story = step.closest<HTMLElement>('[data-step-story]');
    const index = story ? [...story.querySelectorAll('[data-step]')].indexOf(step) : -1;
    ScrollTrigger.create({
      trigger: step,
      start: 'top 62%',
      end: 'bottom 62%',
      onToggle: (self) => {
        step.dataset.active = String(self.isActive);
        if (story && self.isActive) story.dataset.active = String(index);
      },
    });
  }

  const largeScreens = gsap.matchMedia();
  largeScreens.add('(min-width: 64rem)', () => {
    for (const element of all('[data-drift]')) {
      gsap.to(element, {
        yPercent: -8,
        ease: 'none',
        scrollTrigger: { trigger: element, start: 'top 20%', end: 'bottom top', scrub: true },
      });
    }
    for (const image of all('[data-parallax]')) {
      gsap.fromTo(
        image,
        { yPercent: -4 },
        {
          yPercent: 4,
          ease: 'none',
          scrollTrigger: { trigger: image, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      );
    }
  });

  const header = document.querySelector<HTMLElement>('[data-site-header]');
  if (header) {
    ScrollTrigger.create({
      start: 8,
      end: 'max',
      onToggle: (self) => (header.dataset.scrolled = String(self.isActive)),
    });
  }

  // Returned to gsap.context: undone together with everything above on navigation.
  return () => largeScreens.revert();
}

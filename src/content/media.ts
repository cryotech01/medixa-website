/**
 * Every photograph on the public site, by slot. Until the owner's real photos arrive, each slot shows a branded line
 * drawing from public/images/placeholders/ (decorative, so its alt text is empty).
 *
 * To use a real photo:
 * 1. Make a web-sized copy: AVIF or WebP, 1600 × 1200 px (4:3, the same shape, so the layout does not move),
 *    under 200 KB. Put it in public/images/, e.g. public/images/imaging-room.avif.
 * 2. Change that slot below: `src`, `width`, `height`, and an `alt` that describes the photo in a few words.
 */
export interface Photo {
  src: string;
  /** Empty for a decorative image; a real photo needs a short description. */
  alt: string;
  width: number;
  height: number;
}

const placeholder = (file: string): Photo => ({
  src: `/images/placeholders/${file}.svg`,
  alt: '',
  width: 1200,
  height: 900,
});

export const photos = {
  /** For hospitals: an imaging room or a machine in use. */
  hospitals: placeholder('imaging-room'),
  /** For engineers: an engineer working on a machine. */
  engineers: placeholder('engineer'),
  /** Verification: documents being checked. */
  verification: placeholder('documents'),
  /** About: the team or the office. */
  about: placeholder('team'),
} satisfies Record<string, Photo>;

/**
 * Home page hero, wide (16:9), the machine on the right; its left edge fades into blue. Saved in two widths and two
 * formats: `<file>-<width>.avif` and `.webp`. A generated picture supplied by the owner (2026-12-23, UI brief §8), to be
 * replaced by a real photograph when there is one.
 */
export const heroPicture = {
  file: '/images/hero-ct-room',
  widths: [960, 1672],
  alt: 'CT scanner in an imaging room, its side cover open for servicing, with a tool trolley beside it',
  width: 1672,
  height: 941,
} as const;

/**
 * Blue panel of the sign-in pages, 4:3, the machine in the middle, plain at the top (logo) and the bottom (heading).
 * Saved like `heroPicture`. A generated picture supplied by the owner (2026-12-25, UI brief §9.3). It is decorative
 * there, so it has no alt text.
 */
export const loginPicture = {
  file: '/images/login-ct-room',
  widths: [960, 1448],
  width: 1448,
  height: 1080,
} as const;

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

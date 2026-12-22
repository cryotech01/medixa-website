/**
 * How each page is described when another page links to it (UI brief §7.2): written once, so a page reads the same
 * wherever it is offered. Facts only; each line summarises what the page itself says.
 */
export const pageSummaries = {
  '/for-hospitals': {
    title: 'For hospitals',
    text: 'Post a fault for free and choose from verified engineers’ responses.',
  },
  '/for-engineers': {
    title: 'For engineers',
    text: 'See imaging jobs in your city and reply with your own charge.',
  },
  '/how-it-works': {
    title: 'How it works',
    text: 'A job in six steps, from posting the fault to closing it.',
  },
  '/verification': {
    title: 'Verification',
    text: 'What we check for engineers and for hospitals, and who sees it.',
  },
  '/faq': {
    title: 'FAQ',
    text: 'Short answers on cost, privacy, verification and payment.',
  },
  '/cities': {
    title: 'Cities',
    text: 'Where we start, and how we open city by city across India.',
  },
  '/about': {
    title: 'About',
    text: 'Who we are and the four principles we work by.',
  },
  '/contact': {
    title: 'Contact',
    text: 'Write to support, or report a security problem.',
  },
  '/security': {
    title: 'Security',
    text: 'How we protect you, and how to report a problem.',
  },
} as const;

export type PagePath = keyof typeof pageSummaries;

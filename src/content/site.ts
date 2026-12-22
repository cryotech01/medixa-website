/**
 * Facts about the business shown on the website, kept in one place. Every sentence must stay true to the business
 * rules (medixa-backend: docs/requirements/01-business-requirements.md). Copy is reviewed by the owner (design Q8).
 */
export const site = {
  /** Name users see: DOTMEDIXA (owner decision Q11, 2026-12-22). */
  name: 'DOTMEDIXA',
  legalName: 'Medis Group LLP',
  description:
    'Hospitals and diagnostic centres post a fault on an imaging machine. Verified service engineers reply with their availability and their charge. Starting in Pune and Mumbai.',
  supportEmail: 'support@dotmedixa.com',
  securityEmail: 'security@dotmedixa.com',
  /** Initial equipment categories (OD-13, decided 2026-12-04; admin-managed in the backend afterwards). */
  equipmentCategories: [
    'CT',
    'MRI',
    'X-ray, DR and CR',
    'C-arm',
    'Cath lab',
    'Mammography',
    'Ultrasound',
    'DEXA',
    'PET-CT',
  ],
  /** The four job types seeded in the backend (equipment/job-types.service.ts). */
  jobTypes: [
    { name: 'Breakdown repair', description: 'A machine is down or faulty and needs a repair.' },
    { name: 'Preventive maintenance', description: 'Scheduled maintenance of a working machine.' },
    { name: 'Specialist', description: 'Expertise on a make or model the poster does not know.' },
    { name: 'Helper', description: 'An extra pair of hands for an engineer on a job.' },
  ],
} as const;

/** Main navigation, in the order shown in the header and footer. */
export const mainNavigation = [
  { href: '/for-hospitals', label: 'For hospitals' },
  { href: '/for-engineers', label: 'For engineers' },
  { href: '/how-it-works', label: 'How it works' },
  { href: '/cities', label: 'Cities' },
  { href: '/faq', label: 'FAQ' },
] as const;

export const companyNavigation = [
  { href: '/about', label: 'About' },
  { href: '/verification', label: 'Verification' },
  { href: '/contact', label: 'Contact' },
  { href: '/security', label: 'Security' },
] as const;

export const legalNavigation = [
  { href: '/terms', label: 'Terms of use' },
  { href: '/privacy', label: 'Privacy policy' },
] as const;
